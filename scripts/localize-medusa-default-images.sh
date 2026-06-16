#!/usr/bin/env bash
set -euo pipefail

POSTGRES_CONTAINER="${POSTGRES_CONTAINER:-medusa-postgres}"
POSTGRES_USER="${POSTGRES_USER:-medusa}"
POSTGRES_DB="${POSTGRES_DB:-medusa-store}"

docker exec -i "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 <<'SQL'
with thumbnail_map(handle, url) as (
  values
    ('t-shirt', 'http://localhost:9100/default-t-shirt-black-front.jpg'),
    ('sweatshirt', 'http://localhost:9100/default-sweatshirt-front.jpg'),
    ('sweatpants', 'http://localhost:9100/default-sweatpants-front.jpg'),
    ('shorts', 'http://localhost:9100/default-shorts-front.jpg')
)
update product p
set thumbnail = thumbnail_map.url,
    updated_at = now()
from thumbnail_map
where p.handle = thumbnail_map.handle
  and p.thumbnail is distinct from thumbnail_map.url;

with image_map(handle, rank, url) as (
  values
    ('t-shirt', 0, 'http://localhost:9100/default-t-shirt-black-front.jpg'),
    ('t-shirt', 1, 'http://localhost:9100/default-t-shirt-black-back.jpg'),
    ('t-shirt', 2, 'http://localhost:9100/default-t-shirt-white-front.jpg'),
    ('t-shirt', 3, 'http://localhost:9100/default-t-shirt-white-back.jpg'),
    ('sweatshirt', 0, 'http://localhost:9100/default-sweatshirt-front.jpg'),
    ('sweatshirt', 1, 'http://localhost:9100/default-sweatshirt-back.jpg'),
    ('sweatpants', 0, 'http://localhost:9100/default-sweatpants-front.jpg'),
    ('sweatpants', 1, 'http://localhost:9100/default-sweatpants-back.jpg'),
    ('shorts', 0, 'http://localhost:9100/default-shorts-front.jpg'),
    ('shorts', 1, 'http://localhost:9100/default-shorts-back.jpg')
)
update image i
set url = image_map.url,
    updated_at = now()
from product p
join image_map on image_map.handle = p.handle
where i.product_id = p.id
  and i.rank = image_map.rank
  and i.url is distinct from image_map.url;
SQL
