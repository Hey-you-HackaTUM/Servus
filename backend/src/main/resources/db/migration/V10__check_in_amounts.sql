-- A check-in can count more than one: a tap for "I took the stairs" counts the steps of that
-- staircase. How much a tap counts and what is counted are settings of the challenge. Each
-- check-in keeps what it counted, so a later change of the setting does not rewrite the past.
alter table challenge add column check_in_amount integer;
alter table challenge add column check_in_unit varchar(30);
update challenge set check_in_amount = 1, check_in_unit = '' where type = 'check-in';

alter table check_in add column amount integer not null default 1;
