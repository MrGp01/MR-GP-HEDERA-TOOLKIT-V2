
import {
  AccountId,
  Hbar,
  HbarUnit,
  TransferTransaction,
} from "@hiero-ledger/sdk";

import { createHederaClient } from "./client.js";

export async function transferHbar(
  recipientId: string,
  amount: number
) {
  // Validate transfer amount
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Transfer amount must be a positive number.");
  }

  if (amount > 1000) {
    throw new Error(
      "Transfer amount exceeds the toolkit safety limit of 1000 HBAR."
    );
  }

  if (amount < 0.00000001) {
    throw new Error(
      "Transfer amount is below the minimum supported HBAR unit."
    );
  }

  // Create Hedera client
  const client = createHederaClient();

  try {
    const senderId = AccountId.fromString(
      process.env.HEDERA_ACCOUNT_ID!
    );

    const receiverId = AccountId.fromString(recipientId);

    // Prevent sending to the same account
    if (senderId.toString() === receiverId.toString()) {
      throw new Error("Cannot transfer to the same account.");
    }

    // Build transfer transaction
    const transaction = new TransferTransaction()
      .addHbarTransfer(
        senderId,
        Hbar.from(-amount, HbarUnit.Hbar)
      )
      .addHbarTransfer(
        receiverId,
        Hbar.from(amount, HbarUnit.Hbar)
      );

    // Execute transaction
    const response = await transaction.execute(client);

    // Confirm transaction receipt
    const receipt = await response.getReceipt(client);

    return {
      transactionId: response.transactionId.toString(),
      status: receipt.status.toString(),
      sender: senderId.toString(),
      recipient: receiverId.toString(),
      amount,
    };

  } finally {
    client.close();
  }
}
