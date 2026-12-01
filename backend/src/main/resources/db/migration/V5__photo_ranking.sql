-- Challenge type "photo-ranking": people choose the better of two photos, and may upload their own.

-- Whether visitors may upload photos. Only photo-ranking challenges use this column.
alter table challenge add column uploads_open boolean;

create table photo (
    id           bigint generated always as identity primary key,
    challenge_id bigint           not null references challenge on delete cascade,
    -- a label for the team; it is never shown in public
    title        varchar(60)      not null default '',
    -- the stored picture, a file in the uploads folder
    file         varchar(64)      not null unique,
    status       varchar(16)      not null,
    -- Elo rating, moved by every duel
    rating       double precision not null,
    wins         integer          not null default 0,
    duels        integer          not null default 0,
    created_at   timestamptz      not null,
    -- the id in the system the photo was imported from, for example "m12"
    legacy_id    varchar(32)
);
create index photo_by_challenge on photo (challenge_id, status);

-- Every vote: which of two photos won. The rows outlive their photos (no foreign key), so the
-- number of votes of a challenge never shrinks when a photo is deleted.
create table photo_vote (
    id           bigint generated always as identity primary key,
    challenge_id bigint      not null references challenge on delete cascade,
    winner_id    bigint      not null,
    loser_id     bigint      not null,
    -- random id made by the browser; null for imported votes whose browser is not known
    voter_id     varchar(64),
    -- how many places the winner moved up
    rose         integer     not null,
    created_at   timestamptz not null
);
-- a browser's vote on a pair counts once, whichever of the two it chose
create unique index photo_vote_once_per_pair
    on photo_vote (challenge_id, voter_id, least(winner_id, loser_id), greatest(winner_id, loser_id));
create index photo_vote_latest on photo_vote (challenge_id, created_at desc, id desc);
