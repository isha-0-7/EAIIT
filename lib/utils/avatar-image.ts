const SIZE = 256;
const QUALITY = 0.85;

/** Has a message that can be shown to people. */
export class PictureError extends Error {}

/** Cuts the middle square out of a picture and makes it small, as a JPEG data URL. */
export async function toAvatarImage(file: Blob): Promise<string> {
  const picture = await createImageBitmap(file).catch(() => {
    throw new PictureError("This picture can't be opened. Try another one.");
  });
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new PictureError("This browser can't resize pictures.");

  // JPEG has no transparency, which would turn black.
  context.fillStyle = "white";
  context.fillRect(0, 0, SIZE, SIZE);
  context.imageSmoothingQuality = "high";
  const side = Math.min(picture.width, picture.height);
  context.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  picture.close();

  return canvas.toDataURL("image/jpeg", QUALITY);
}
