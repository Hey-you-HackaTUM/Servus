-- People who may sign in to the quest desk.
create table app_user (
    id            bigint generated always as identity primary key,
    -- stored in lower case
    email         varchar(254) not null unique,
    name          varchar(80)  not null,
    password_hash varchar(200) not null,
    role          varchar(16)  not null,
    -- someone who is not active cannot sign in and cannot renew a sign-in
    active        boolean      not null default true,
    created_at    timestamptz  not null
);

-- What keeps someone signed in: a long random text the browser holds in a cookie. Only its hash is
-- stored, and every use replaces it by a new one.
create table refresh_token (
    id         bigint generated always as identity primary key,
    user_id    bigint      not null references app_user on delete cascade,
    token_hash varchar(64) not null unique,
    expires_at timestamptz not null,
    created_at timestamptz not null
);
create index refresh_token_by_user on refresh_token (user_id);

-- the person behind a step or a decision of the team, as far as it is known
alter table review_event add column actor_name varchar(80);
alter table review add column decided_by_name varchar(80);
