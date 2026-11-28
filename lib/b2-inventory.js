import { ListObjectVersionsCommand } from "@aws-sdk/client-s3";

// Count retained versions as well as current objects. Delete markers cost no
// object bytes. Use a dedicated bucket; this is not account-wide billing data.
export async function bucketVersions(s3, bucket) {
  const versions = [];
  let KeyMarker, VersionIdMarker;
  do {
    const page = await s3.send(
      new ListObjectVersionsCommand({
        Bucket: bucket,
        KeyMarker,
        VersionIdMarker,
        MaxKeys: 1000,
      }),
    );
    versions.push(...(page.Versions || []), ...(page.DeleteMarkers || []));
    if (!page.IsTruncated) break;
    if (
      !page.NextKeyMarker ||
      (page.NextKeyMarker === KeyMarker &&
        page.NextVersionIdMarker === VersionIdMarker)
    )
      throw Error(
        "Could not complete B2 bucket inventory. Uploads are paused.",
      );
    KeyMarker = page.NextKeyMarker;
    VersionIdMarker = page.NextVersionIdMarker;
  } while (true);
  return versions;
}
export async function bucketBytes(s3, bucket) {
  return (await bucketVersions(s3, bucket)).reduce(
    (sum, version) => sum + (version.Size || 0),
    0,
  );
}
