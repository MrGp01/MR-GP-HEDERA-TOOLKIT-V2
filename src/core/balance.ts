import {
  AccountId,
  MirrorNodeAccountBalanceQuery,
} from "@hiero-ledger/sdk";

import { createHederaClient } from "./client.js";

export async function getAccountBalance() {
  const client = createHederaClient();

  try {
    const accountId = AccountId.fromString(
      process.env.HEDERA_ACCOUNT_ID!
    );

    const balance = await new MirrorNodeAccountBalanceQuery()
  .setAccountId(accountId)
  .execute(client);

    return {
      accountId: accountId.toString(),
      hbar: balance.hbars.toString(),
      tinybars: balance.hbars.toTinybars().toString(),
    };
  } finally {
    client.close();
  }
}