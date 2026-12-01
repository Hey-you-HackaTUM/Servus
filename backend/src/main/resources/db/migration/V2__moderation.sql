-- Review of what visitors submit. A review belongs to one submission, addressed by its kind
-- (for example "text-answer" or "photo") and its id in that kind's table.
create table review (
    id            bigint generated always as identity primary key,
    kind          varchar(32) not null,
    subject_id    bigint      not null,
    checking      boolean     not null default false,
    ai_decision   varchar(16),
    ai_category   varchar(32),
    ai_reason     varchar(300),
    ai_model      varchar(120),
    ai_checked_at timestamptz,
    decided_by    varchar(16),
    decided_at    timestamptz,
    unique (kind, subject_id)
);

-- Everything that happened to a submission, oldest first: who did what, and when.
create table review_event (
    id         bigint generated always as identity primary key,
    kind       varchar(32)  not null,
    subject_id bigint       not null,
    at         timestamptz  not null,
    actor      varchar(16)  not null,
    action     varchar(120) not null,
    note       varchar(400) not null default ''
);
create index review_event_by_subject on review_event (kind, subject_id, at, id);

-- Submissions waiting for the AI check.
create table review_job (
    id         bigint generated always as identity primary key,
    kind       varchar(32) not null,
    subject_id bigint      not null,
    state      varchar(16) not null,
    created_at timestamptz not null
);

-- How the submissions of one challenge are reviewed: who decides, and the organizer's description
-- of the challenge and of what must be filtered. No row means the defaults.
create table moderation_rules (
    challenge_id bigint        primary key references challenge on delete cascade,
    mode         varchar(16)   not null,
    guidance     varchar(1000) not null default ''
);
