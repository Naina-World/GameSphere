import crypto from "crypto";

// Chat text is stored as AES-256-GCM ciphertext. The key lives only in the server's
// environment, so a copy of the database alone cannot be read.
const PREFIX = "enc:v1:";

const getKey = () => {
  const key = Buffer.from(process.env.MESSAGE_KEY || "", "base64");
  if (key.length !== 32) throw new Error("MESSAGE_KEY must be 32 random bytes, base64 encoded");
  return key;
};
export const checkMessageKey = () => {
  getKey();
};

export const isEncrypted = (value) => typeof value === "string" && value.startsWith(PREFIX);

// chatId is authenticated too, so ciphertext cannot be moved into another chat
export const encryptText = (plain, chatId) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);
  cipher.setAAD(Buffer.from(String(chatId)));
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return PREFIX + [iv, cipher.getAuthTag(), data].map((part) => part.toString("base64")).join(":");
};

export const decryptText = (value, chatId) => {
  if (!isEncrypted(value)) return value; // saved before encryption was added
  try {
    const [iv, tag, data] = value.slice(PREFIX.length).split(":").map((part) => Buffer.from(part, "base64"));
    const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), iv, { authTagLength: 16 });
    decipher.setAAD(Buffer.from(String(chatId)));
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
  } catch {
    return "This message can't be read";
  }
};
