-- A challenge has its own address, /challenges/<slug>, and one type (check-in, text answer, poll,
-- photo ranking, ...). All types share this table; "type" says which one a row is, and a type that
-- needs settings of its own adds its columns in its own migration.
create table challenge (
    id          bigint generated always as identity primary key,
    type        varchar(32)  not null,
    slug        varchar(48)  not null unique,
    title       varchar(60)  not null,
    instruction varchar(160) not null,
    status      varchar(16)  not null,
    design      varchar(32)  not null,
    starts_at   timestamptz,
    ends_at     timestamptz,
    created_at  timestamptz  not null
);

-- Type "check-in": every tap is a row.
create table check_in (
    id           bigint generated always as identity primary key,
    challenge_id bigint      not null references challenge on delete cascade,
    created_at   timestamptz not null
);
create index check_in_by_challenge on check_in (challenge_id, created_at);
