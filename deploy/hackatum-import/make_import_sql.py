#!/usr/bin/env python3
"""Turns the data of the hackaTUM 2026 system (Servus, Python and Valkey) into SQL for the new database.

Usage:  make_import_sql.py SNAPSHOT_DIR > import.sql

SNAPSHOT_DIR holds what the old server's backup produced:
  data.json        all app data (the old scripts/backup.py dump)
  appendonlydir/   Valkey's write log; the only place that still knows every single vote
  uploads/         the uploaded pictures (not read here, only checked for completeness)

The three challenges of the event become challenges of the generic types:
  coffee       -> check-in       with the design "coffee"
  compliments  -> text-answer    with the design "compliment"
  memes        -> photo-ranking  with the design "meme"
Everything people did is kept with its original times: every cup, every compliment with its status,
every meme with its record, every vote, every review with its history, and the three printed stickers
(/meme, /coffee, /compliment) with their scan counts. The seven demo stickers of the city mock-up are
left out: they pointed to demo quests and were never scanned.

The SQL runs in one transaction on an empty database and ends with checks; if a check fails,
nothing is imported. Only the Python standard library is needed.
"""

import collections
import datetime
import json
import pathlib
import sys

PREFIX = "hy"
EVENT_START = "2026-11-27T17:00:00Z"  # the old setting event_start, 18:00 in Munich
EVENT_END = "2026-11-29T13:00:00Z"  # the old setting event_end, 14:00 in Munich

# slug, type, design, title and instruction (the old defaults, used unless the quest desk changed them)
CHALLENGES = {
    "memes": ("photo-ranking", "meme", "Meme of hackaTUM", "Tap the funnier one, or upload your own meme."),
    "coffee": ("check-in", "coffee", "Coffee counter", "Just got a coffee? Tap the button. Every cup counts on the big screen."),
    "compliments": (
        "text-answer",
        "compliment",
        "Compliment board",
        "What do you love about hackaTUM? Say it. Every message is checked before it shows up on the big screen.",
    ),
}
# The old system had one fixed set of rules for the AI check. What it said about each challenge
# becomes that challenge's own moderation rules in the new system.
GUIDANCE = {
    "compliments": (
        "People at the hackaTUM hackathon leave a short compliment for a stranger or say what they love about "
        "the event. Welcome: kind, encouraging, warm or harmlessly funny messages, in English or German. "
        'Filter everything that is not positive: complaints, put-downs, sarcasm aimed at someone, backhanded '
        'compliments ("nice code, for once").'
    ),
    "memes": (
        "A meme battle at the hackaTUM hackathon: people upload a meme and vote which of two is funnier. "
        "Welcome: self-irony and gentle everyday humour (tiredness, coffee, bugs, public transport, hackathon chaos). "
        "Filter memes that are mainly bitter, demeaning or gloomy."
    ),
}
STICKERS = {"MEME": "memes", "COFFEE": "coffee", "COMPLIMENT": "compliments"}  # printed code -> challenge
KINDS = {"compliment": ("text-answer", "text_answer"), "meme": ("photo", "photo")}  # old kind -> new kind, table

# On 2026-11-29 one visitor sent 414 votes with throwaway browser ids from one address within 16 minutes.
# The team had them removed from the standings on the same day (the live data in data.json is already
# corrected). The write log still contains them, so they are left out here by the same rule as then:
# every vote in the window, except those of two browser ids that also voted normally.
FAKE_WINDOW = ("2026-11-29T09:05:00Z", "2026-11-29T09:21:00Z")
REAL_VOTERS_IN_WINDOW = {"6f07ef2681deb44e7db3733b2c1f9611", "1bb22087153b4146ade49608ee4193a4"}


def millis(iso: str) -> int:
    return int(datetime.datetime.fromisoformat(iso.replace("Z", "+00:00")).timestamp() * 1000)


def commands(log: pathlib.Path):
    """The commands of a Valkey append-only file, each as a list of texts."""
    data = log.read_bytes()
    at = 0
    while at < len(data):
        line_end = data.index(b"\r\n", at)
        head = data[at:line_end]
        at = line_end + 2
        if not head.startswith(b"*"):  # an annotation such as "#TS:..."
            continue
        parts = []
        for _ in range(int(head[1:])):
            line_end = data.index(b"\r\n", at)
            length = int(data[at + 1 : line_end])
            parts.append(data[line_end + 2 : line_end + 2 + length].decode("utf-8", "replace"))
            at = line_end + 2 + length + 2
        yield parts


def votes_in(log: pathlib.Path) -> list[dict]:
    """Every vote the write log knows, oldest first: who (browser id), winner, loser, when, places gained.

    A vote was two steps: first the browser's mark for the pair (SET hy:voted:<browser>:<a>:<b>),
    then the result (SET hy:memes:last_duel {...}). Marks wait here until their result comes.
    Before the event the team emptied the battle once (DEL ... hy:memes:votes); test votes from
    before that do not count, as they did not count in the old system.
    """
    waiting = collections.defaultdict(collections.deque)  # pair -> browser ids whose result is still to come
    found = []
    for command in commands(log):
        if command[0].upper() == "DEL" and f"{PREFIX}:memes:votes" in command[1:]:
            found.clear()
        if command[0].upper() != "SET" or len(command) < 3:
            continue
        key = command[1].split(":")
        if key[:2] == [PREFIX, "voted"] and len(key) == 5:
            waiting[(key[3], key[4])].append(key[2])
        elif command[1] == f"{PREFIX}:memes:last_duel":
            duel = json.loads(command[2])
            pair = tuple(sorted([duel["winner"], duel["loser"]]))
            voter = waiting[pair].popleft() if waiting[pair] else None
            found.append({"voter": voter, "winner": duel["winner"], "loser": duel["loser"], "at": duel["at"], "rose": duel["rose"]})
    return found


def text(value: str | None) -> str:
    return "null" if value is None else "'" + value.replace("'", "''") + "'"


def moment(ms: int | str | None) -> str:
    return "null" if ms in (None, "") else f"pg_temp.at({int(float(ms))})"


def main() -> None:
    snapshot = pathlib.Path(sys.argv[1])
    data = {key: value[1] for key, value in json.loads((snapshot / "data.json").read_text()).items()}
    get = lambda *parts: data.get(":".join((PREFIX, *parts)))
    ids = lambda group: sorted((key.split(":")[2] for key in data if key.startswith(f"{PREFIX}:{group}:")), key=lambda i: int(i[1:]))

    # ---------- read ----------
    cups = [int(cup) for cup in get("coffee", "cups") or []]
    compliments = [get("compliment", i) for i in ids("compliment")]
    status_changed = {i: at for status in ("pending", "approved", "rejected") for i, at in get("compliments", status) or []}
    # In the order of their old ids as texts (m10 before m4): on a tie in the ranking the old screens put
    # the meme with the "smaller" id text first, the new system the one with the smaller number.
    memes = sorted((get("meme", i) for i in ids("meme")), key=lambda meme: meme["id"])
    stickers = {code: get("tag", code) for code in STICKERS if get("tag", code)}

    window = tuple(millis(edge) for edge in FAKE_WINDOW)
    all_votes = votes_in(snapshot / "appendonlydir" / "appendonly.aof.1.incr.aof")
    votes = [v for v in all_votes if not (window[0] <= v["at"] < window[1] and v["voter"] not in REAL_VOTERS_IN_WINDOW)]

    # ---------- check before writing anything ----------
    problems = []
    if len(votes) != int(get("memes", "votes") or 0):
        problems.append(f"the write log gives {len(votes)} votes, the data says {get('memes', 'votes')}")
    wins, duels = collections.Counter(v["winner"] for v in votes), collections.Counter()
    for v in votes:
        duels[v["winner"]] += 1
        duels[v["loser"]] += 1
    known = {meme["id"] for meme in memes}
    for meme in memes:
        if (wins[meme["id"]], duels[meme["id"]]) != (int(meme.get("wins", 0)), int(meme.get("duels", 0))):
            problems.append(f"{meme['id']}: votes give {wins[meme['id']]} wins of {duels[meme['id']]}, the data says {meme.get('wins')} of {meme.get('duels')}")
    problems += [f"a vote names {i}, which no longer exists" for i in sorted(set(duels) - known)]
    problems += [f"compliment {c['id']} has no status time" for c in compliments if c["id"] not in status_changed]
    missing = [meme["image"] for meme in memes if not (snapshot / "uploads" / meme["image"]).is_file()]
    problems += [f"picture {name} is missing in uploads/" for name in missing]
    problems += [f"sticker {code} is missing" for code in STICKERS if code not in stickers]
    if problems:
        sys.exit("The snapshot is not consistent, nothing was written:\n  " + "\n  ".join(problems))

    reviews, events = [], []
    for old_kind, (kind, table) in KINDS.items():
        existing = {record["id"] for record in (compliments if old_kind == "compliment" else memes)}
        for i in sorted(k.split(":")[3] for k in data if k.startswith(f"{PREFIX}:review:{old_kind}:")):
            if i in existing:
                reviews.append((kind, table, i, get("review", old_kind, i)))
        for i in sorted(k.split(":")[3] for k in data if k.startswith(f"{PREFIX}:reviewlog:{old_kind}:")):
            if i in existing:
                events += [(kind, table, i, json.loads(event)) for event in get("reviewlog", old_kind, i)]

    # ---------- write ----------
    out = []
    emit = out.append
    emit("-- Generated by deploy/hackatum-import/make_import_sql.py. Contains what visitors submitted: keep it private.")
    emit("begin;")
    emit("set local standard_conforming_strings = on;")
    emit("create function pg_temp.at(bigint) returns timestamptz language sql immutable as\n"
         "    $$ select timestamptz 'epoch' + $1 * interval '1 millisecond' $$;")
    emit("do $$ begin\n    if exists (select 1 from challenge) then\n"
         "        raise exception 'This database already has challenges. The import is made for an empty one.';\n"
         "    end if;\nend $$;")

    emit("\n-- the three challenges")
    for slug, (kind, design, title, instruction) in CHALLENGES.items():
        stored = get("challenge", slug) or {}
        status = "PAUSED" if stored.get("paused") == "1" else "LIVE"
        uploads = ("true" if stored.get("visitor_uploads", "1") == "1" else "false") if kind == "photo-ranking" else "null"
        period = (f"'{EVENT_START}'", f"'{EVENT_END}'") if kind == "check-in" else ("null", "null")
        counted = ("1", "'coffees'") if kind == "check-in" else ("null", "null")  # a cup counts one
        emit("insert into challenge (type, slug, title, instruction, status, design, starts_at, ends_at, created_at, uploads_open, "
             "check_in_amount, check_in_unit) values "
             f"({text(kind)}, {text(slug)}, {text(stored.get('title', title))}, {text(stored.get('instruction', instruction))}, "
             f"{text(status)}, {text(design)}, {period[0]}, {period[1]}, '{EVENT_START}', {uploads}, {counted[0]}, {counted[1]});")
    challenge = lambda slug: f"(select id from challenge where slug = {text(slug)})"
    for slug, guidance in GUIDANCE.items():
        emit(f"insert into moderation_rules (challenge_id, mode, guidance) values ({challenge(slug)}, 'AUTO', {text(guidance)});")

    emit(f"\n-- {len(cups)} cups of coffee")
    for cup in cups:
        emit(f"insert into check_in (challenge_id, created_at) values ({challenge('coffee')}, {moment(cup)});")

    emit(f"\n-- {len(compliments)} compliments")
    for c in compliments:
        emit("insert into text_answer (challenge_id, text, status, created_at, status_changed_at, legacy_id) values "
             f"({challenge('compliments')}, {text(c['text'])}, {text(c['status'].upper())}, {moment(c['created_at'])}, "
             f"{moment(status_changed[c['id']])}, {text(c['id'])});")

    emit(f"\n-- {len(memes)} memes")
    for m in memes:
        emit("insert into photo (challenge_id, title, file, status, rating, wins, duels, created_at, legacy_id) values "
             f"({challenge('memes')}, {text(m.get('title', ''))}, {text(m['image'])}, {text(m.get('status', 'pending').upper())}, "
             f"{float(m.get('rating', 1000))!r}, {int(m.get('wins', 0))}, {int(m.get('duels', 0))}, {moment(m['created_at'])}, {text(m['id'])});")

    emit(f"\n-- {len(votes)} votes ({len(all_votes) - len(votes)} fake votes of 2026-11-29 left out)")
    photo = lambda legacy: f"(select id from photo where legacy_id = {text(legacy)})"
    for v in votes:
        emit("insert into photo_vote (challenge_id, winner_id, loser_id, voter_id, rose, created_at) values "
             f"({challenge('memes')}, {photo(v['winner'])}, {photo(v['loser'])}, {text(v['voter'])}, {int(v['rose'])}, {moment(v['at'])});")

    emit(f"\n-- {len(reviews)} reviews with {len(events)} history entries")
    subject = lambda table, legacy: f"(select id from {table} where legacy_id = {text(legacy)})"
    for kind, table, i, r in reviews:
        upper = lambda field: text(r[field].upper()) if r.get(field) else "null"
        emit("insert into review (kind, subject_id, checking, ai_decision, ai_category, ai_reason, ai_model, ai_checked_at, decided_by, decided_at) values "
             f"({text(kind)}, {subject(table, i)}, {'true' if r.get('checking') == '1' else 'false'}, {upper('ai_decision')}, {upper('ai_category')}, "
             f"{text(r.get('ai_reason'))}, {text(r.get('ai_model'))}, {moment(r.get('ai_checked_at'))}, {upper('decided_by')}, {moment(r.get('decided_at'))});")
    for kind, table, i, e in events:
        emit("insert into review_event (kind, subject_id, at, actor, action, note) values "
             f"({text(kind)}, {subject(table, i)}, {moment(e['at'])}, {text(e['by'].upper())}, {text(e['action'])}, {text(e.get('note', ''))});")

    emit(f"\n-- the {len(stickers)} printed stickers")
    for code, s in stickers.items():
        created = moment(s["created_at"]) if int(s.get("created_at") or 0) else f"'{EVENT_START}'"
        emit("insert into sticker (code, challenge_id, label, active, scans, last_scan_at, created_at) values "
             f"({text(code)}, {challenge(STICKERS[code])}, {text(s.get('label', ''))}, {'true' if s.get('active') == '1' else 'false'}, "
             f"{int(s.get('scans', 0))}, {moment(s.get('last_scan'))}, {created});")

    emit("\n-- nothing is kept unless every number is right")
    expected = {
        "challenge": 3, "check_in": len(cups), "text_answer": len(compliments), "photo": len(memes),
        "photo_vote": len(votes), "review": len(reviews), "review_event": len(events), "sticker": len(stickers),
    }
    checks = "".join(
        f"    if (select count(*) from {table}) <> {count} then raise exception '{table}: % rows instead of {count}', (select count(*) from {table}); end if;\n"
        for table, count in expected.items())
    checks += ("    if (select sum(wins) from photo) <> (select count(*) from photo_vote) then raise exception 'wins and votes differ'; end if;\n"
               "    if exists (select 1 from photo_vote where winner_id is null or loser_id is null) then raise exception 'a vote without its photos'; end if;\n"
               "    if exists (select 1 from review where subject_id is null) or exists (select 1 from review_event where subject_id is null) then\n"
               "        raise exception 'a review without its submission';\n    end if;\n")
    emit("do $$ begin\n" + checks + "end $$;")
    emit("commit;")
    print("\n".join(out))

    by_status = collections.Counter(c["status"] for c in compliments)
    print(f"cups {len(cups)} | compliments {len(compliments)} {dict(by_status)} | memes {len(memes)} | "
          f"votes {len(votes)} (left out {len(all_votes) - len(votes)}, without browser id {sum(1 for v in votes if not v['voter'])}) | "
          f"reviews {len(reviews)} | history {len(events)} | stickers {len(stickers)}", file=sys.stderr)


if __name__ == "__main__":
    main()
