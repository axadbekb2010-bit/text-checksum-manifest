import { createHash } from "node:crypto";
/** Create and verify SHA-256 manifests for UTF-8 text file bundles. */
export const run = ({ files, manifest }) => {
  if (!files || typeof files !== "object" || Array.isArray(files))
    throw Error("files required");
  const hashes = Object.fromEntries(
    Object.keys(files)
      .sort()
      .map((k) => {
        if (typeof files[k] !== "string") throw Error("Text required");
        return [k, createHash("sha256").update(files[k], "utf8").digest("hex")];
      }),
  );
  if (manifest === undefined) return { hashes };
  if (
    !manifest ||
    Object.values(manifest).some(
      (v) => typeof v !== "string" || !/^[a-f0-9]{64}$/.test(v),
    )
  )
    throw Error("Invalid manifest");
  return {
    hashes,
    added: Object.keys(hashes).filter((k) => !Object.hasOwn(manifest, k)),
    missing: Object.keys(manifest)
      .filter((k) => !Object.hasOwn(hashes, k))
      .sort(),
    changed: Object.keys(hashes).filter(
      (k) => Object.hasOwn(manifest, k) && manifest[k] !== hashes[k],
    ),
  };
};
