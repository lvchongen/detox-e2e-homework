#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
IMAGE_DIR="$ROOT_DIR/detox-product-images"

mkdir -p "$IMAGE_DIR"

download_image() {
  local seed="$1"
  local file_name="$2"
  local width="${3:-900}"
  local height="${4:-900}"
  local target="$IMAGE_DIR/$file_name"
  local min_bytes=10000

  if [ -s "$target" ] && [ "$(wc -c < "$target")" -ge "$min_bytes" ]; then
    return
  fi

  echo "Downloading $file_name..."
  curl -fL --retry 3 --retry-delay 1 \
    "https://picsum.photos/seed/$seed/$width/$height" \
    -o "$target"
}

download_url() {
  local url="$1"
  local file_name="$2"
  local target="$IMAGE_DIR/$file_name"
  local min_bytes=10000

  if [ -s "$target" ] && [ "$(wc -c < "$target")" -ge "$min_bytes" ]; then
    return
  fi

  echo "Downloading $file_name..."
  curl -fL --retry 3 --retry-delay 1 "$url" -o "$target"
}

download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/tee-black-front.png" "default-t-shirt-black-front.jpg"
download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/tee-black-back.png" "default-t-shirt-black-back.jpg"
download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/tee-white-front.png" "default-t-shirt-white-front.jpg"
download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/tee-white-back.png" "default-t-shirt-white-back.jpg"
download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatshirt-vintage-front.png" "default-sweatshirt-front.jpg"
download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatshirt-vintage-back.png" "default-sweatshirt-back.jpg"
download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatpants-gray-front.png" "default-sweatpants-front.jpg"
download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatpants-gray-back.png" "default-sweatpants-back.jpg"
download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/shorts-vintage-front.png" "default-shorts-front.jpg"
download_url "https://medusa-public-images.s3.eu-west-1.amazonaws.com/shorts-vintage-back.png" "default-shorts-back.jpg"
download_image "detox-hero-sale" "detox-hero-sale.jpg" 1200 360
download_image "detox-hero-new-arrivals" "detox-hero-new-arrivals.jpg" 1200 360
download_image "detox-hero-travel" "detox-hero-travel.jpg" 1200 360
download_image "detox-hoodie" "detox-hoodie.jpg"
download_image "detox-cap" "detox-cap.jpg"
download_image "detox-tote-bag" "detox-tote-bag.jpg"
download_image "detox-premium-jacket" "detox-premium-jacket.jpg"
download_image "detox-limited-socks" "detox-limited-socks.jpg"

for number in $(seq -f "%03g" 1 72); do
  download_image "detox-catalog-$number" "detox-catalog-$number.jpg"
done

echo "Prepared $(find "$IMAGE_DIR" -maxdepth 1 -name '*.jpg' | wc -l | tr -d ' ') local Detox product images in $IMAGE_DIR"
