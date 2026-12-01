-- A challenge is one of the base types (check-in, text answer, poll, photo ranking) with its own
-- address: /challenges/<slug>. Everything people do in a challenge refers to it and goes with it.
create table challenge (
    id              bigint generated always as identity primary key,
    slug            varchar(48)  not null unique,
    type            varchar(32)  not null,
    title           varchar(60)  not null,
    instruction     varchar(160) not null,
    status          varchar(16)  not null,
    design          varchar(32)  not null,
    visitor_uploads boolean      not null default true,
    starts_at       timestamptz,
    ends_at         timestamptz,
    created_at      timestamptz  not null
);

create table check_in (
    id           bigint generated always as identity primary key,
    challenge_id bigint      not null references challenge on delete cascade,
    created_at   timestamptz not null
);
create index check_in_by_challenge on check_in (challenge_id, created_at);
