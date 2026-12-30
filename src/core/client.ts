import "dotenv/config";

import {
  AccountId,
  Client,
  PrivateKey,
} from "@hiero-ledger/sdk";

export function createHederaClient(): Client {
  const accountId = process.env.HEDERA_ACCOUNT_ID;
  const privateKey = process.env.HEDERA_PRIVATE_KEY;

  if (!accountId || !privateKey) {
    throw new Error("Missing Hedera credentials in .env");
  }

  const client = Client.forTestnet();

  const parsedKey = PrivateKey.fromStringECDSA(
    privateKey.trim()
  );

  client.setOperator(
    AccountId.fromString(accountId),
    parsedKey
  );

  return client;
}