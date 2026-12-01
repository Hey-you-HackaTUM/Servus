-- Where a sticker hangs, for the quest desk's map. Both empty for a sticker without a place.
alter table sticker add column latitude double precision;
alter table sticker add column longitude double precision;
