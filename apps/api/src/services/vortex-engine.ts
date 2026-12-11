import { decryptText } from "../crypto.js";
import {
  computeFieldReading,
  natalVectorsFromBirthDate,
  natalVectorsFromSeed,
  toVectors,
} from "../vortex.js";

type UserVortexContext = {
  birthDateEncrypted?: Buffer | null;
  symbolicSeed?: number | null;
};

export function computeVortexField(
  date: Date,
  birthDateEncrypted?: Buffer | null,
  symbolicSeed?: number | null,
  emotionalIntensity?: number
) {
  const current = toVectors(date);
  let natal = natalVectorsFromSeed(symbolicSeed ?? 3);

  if (birthDateEncrypted) {
    try {
      const birthDateIso = decryptText(birthDateEncrypted.toString("utf8"));
      natal = natalVectorsFromBirthDate(new Date(birthDateIso));
    } catch {
      natal = natalVectorsFromSeed(symbolicSeed ?? 3);
    }
  }

  return computeFieldReading(current, natal, emotionalIntensity);
}

export function computeVortexFieldForUser(
  date: Date,
  user: UserVortexContext,
  emotionalIntensity?: number
) {
  return computeVortexField(
    date,
    user.birthDateEncrypted ?? null,
    user.symbolicSeed ?? null,
    emotionalIntensity
  );
}
