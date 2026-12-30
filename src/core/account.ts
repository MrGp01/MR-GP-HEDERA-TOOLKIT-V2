
import {
  AccountId,
  AccountInfoQuery,
} from "@hiero-ledger/sdk";

import { createHederaClient } from "./client.js";

interface MirrorAccountResponse {
  account: string;
  created_timestamp?: string;
  memo?: string;
  key?: {
    key?: string;
  };
  deleted?: boolean;
}

export async function getAccountInformation() {
  const accountIdValue = process.env.HEDERA_ACCOUNT_ID;

  if (!accountIdValue) {
    throw new Error("Missing Hedera account ID in .env");
  }

  const accountId = AccountId.fromString(accountIdValue);
  const client = createHederaClient();

  try {
    // Retrieve account information from Hedera
    const accountInfo = await new AccountInfoQuery()
      .setAccountId(accountId)
      .execute(client);

    // Retrieve account creation information from Mirror Node
    const mirrorUrl =
      `https://testnet.mirrornode.hedera.com/api/v1/accounts/${accountId.toString()}`;

    const mirrorResponse = await fetch(mirrorUrl);

    if (!mirrorResponse.ok) {
      throw new Error(
        `Mirror Node error: ${mirrorResponse.status}`
      );
    }

    const mirrorData =
      (await mirrorResponse.json()) as MirrorAccountResponse;

    const publicKey = accountInfo.key
      ? accountInfo.key.toString()
      : "Not available";

    const createdAt = mirrorData.created_timestamp
      ? new Date(
          Number(mirrorData.created_timestamp) * 1000
        ).toISOString()
      : "Not available";

    return {
      accountId: accountInfo.accountId.toString(),
      publicKey,
      balance: accountInfo.balance.toString(),
      memo: accountInfo.accountMemo,
      createdAt,
      status: accountInfo.isDeleted ? "Deleted" : "Active",
      network: "Hedera Testnet",
      expirationTime: accountInfo.expirationTime.toString(),
      receiverSignatureRequired:
        accountInfo.isReceiverSignatureRequired,
      maxAutomaticTokenAssociations:
        accountInfo.maxAutomaticTokenAssociations,
    };

  } finally {
    client.close();
  }
}
