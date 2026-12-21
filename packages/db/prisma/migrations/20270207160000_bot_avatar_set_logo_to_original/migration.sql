-- Data only. This build never offers the logo icon set ('rakazo'), so stored values move to the
-- original shapes. The previous release reads 'organic' like any other set, and pins are kept.
UPDATE "user" SET "botAvatarSet" = 'organic' WHERE "botAvatarSet" = 'rakazo';
UPDATE "bots" SET "avatarSet" = 'organic' WHERE "avatarSet" = 'rakazo';
