-- Challenge type "text-answer": short texts that are public only after they were approved.
create table text_answer (
    id                bigint generated always as identity primary key,
    challenge_id      bigint       not null references challenge on delete cascade,
    text              varchar(160) not null,
    status            varchar(16)  not null,
    created_at        timestamptz  not null,
    -- when the answer got its current status; approved answers are shown newest first by this
    status_changed_at timestamptz  not null,
    -- the id in the system the answer was imported from, for example "c12"
    legacy_id         varchar(32)
);
create index text_answer_by_challenge on text_answer (challenge_id, status, status_changed_at);
