-- QR stickers. A printed sticker carries <public address>/<code>; the code points to a challenge.
-- The code never changes once printed; what it opens and where it hangs can change at any time.
create table sticker (
    -- the printed code, stored upper case
    code         varchar(16) primary key,
    challenge_id bigint      not null references challenge on delete cascade,
    -- where the sticker hangs, for the team
    label        varchar(80) not null default '',
    active       boolean     not null default true,
    scans        integer     not null default 0,
    last_scan_at timestamptz,
    created_at   timestamptz not null
);
create index sticker_by_challenge on sticker (challenge_id);
