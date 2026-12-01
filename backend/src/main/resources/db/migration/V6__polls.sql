-- Challenge type "poll": a question with a few answers to choose from.
create table poll_option (
    id           bigint generated always as identity primary key,
    challenge_id bigint      not null references challenge on delete cascade,
    label        varchar(60) not null,
    -- the place of the option in the list, starting at 0
    position     integer     not null
);
create index poll_option_by_challenge on poll_option (challenge_id, position);

create table poll_vote (
    id           bigint generated always as identity primary key,
    challenge_id bigint      not null references challenge on delete cascade,
    option_id    bigint      not null references poll_option on delete cascade,
    -- random id made by the browser, only used so a device has one vote per poll
    voter_id     varchar(64) not null,
    created_at   timestamptz not null,
    unique (challenge_id, voter_id)
);
create index poll_vote_by_option on poll_vote (option_id);
