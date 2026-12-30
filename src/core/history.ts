
import "dotenv/config";

interface HederaTransfer {
  account: string;
  amount: number;
  is_approval: boolean;
}

interface HederaTransaction {
  transaction_id: string;
  name: string;
  result: string;
  consensus_timestamp: string;
  charged_tx_fee: number;
  transfers?: HederaTransfer[];
}

interface TransactionHistoryResponse {
  transactions: HederaTransaction[];
}

export interface TransactionFilters {
  search?: string;
  status?: "SUCCESS" | "FAILED" | "ALL";
  direction?: "SENT" | "RECEIVED" | "ALL";
  fromDate?: string;
  toDate?: string;
}

const TINYBARS_PER_HBAR = 100_000_000;

// Minimum outgoing amount after excluding the network fee.
const MIN_TRANSFER_TINYBARS = 100;

function getAccountNetMovement(
  tx: HederaTransaction,
  accountId: string
): number {
  return (tx.transfers ?? [])
    .filter(
      (transfer) =>
        transfer.account.trim() === accountId.trim()
    )
    .reduce(
      (total, transfer) => total + transfer.amount,
      0
    );
}

function formatHbar(tinybars: number): string {
  return (Math.abs(tinybars) / TINYBARS_PER_HBAR).toFixed(8);
}

export async function getTransactionHistory(
  limit = 10,
  filters: TransactionFilters = {}
) {
  const accountId = process.env.HEDERA_ACCOUNT_ID;

  if (!accountId) {
    throw new Error("Missing Hedera account ID in .env");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("Limit must be between 1 and 100.");
  }

  const url =
    "https://testnet.mirrornode.hedera.com/api/v1/transactions" +
    `?account.id=${encodeURIComponent(accountId)}` +
    `&limit=${limit}&order=desc`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Mirror Node error: ${response.status}`);
  }

  const data =
    (await response.json()) as TransactionHistoryResponse;

  let transactions = data.transactions ?? [];

  // SEARCH BY TRANSACTION ID, TYPE OR STATUS
  if (filters.search?.trim()) {
    const search = filters.search.trim().toLowerCase();

    transactions = transactions.filter((tx) =>
      tx.transaction_id.toLowerCase().includes(search) ||
      tx.name.toLowerCase().includes(search) ||
      tx.result.toLowerCase().includes(search)
    );
  }

  // FILTER BY STATUS
  if (filters.status && filters.status !== "ALL") {
    transactions = transactions.filter((tx) => {
      const result = tx.result.toUpperCase();

      return filters.status === "SUCCESS"
        ? result === "SUCCESS"
        : result !== "SUCCESS";
    });
  }

  // FILTER BY DATE
  if (filters.fromDate || filters.toDate) {
    transactions = transactions.filter((tx) => {
      const timestamp =
        Number(tx.consensus_timestamp) * 1000;

      const transactionDate = new Date(timestamp);

      if (Number.isNaN(transactionDate.getTime())) {
        return false;
      }

      if (filters.fromDate) {
        const from = new Date(
          `${filters.fromDate}T00:00:00`
        );

        if (
          Number.isNaN(from.getTime()) ||
          transactionDate < from
        ) {
          return false;
        }
      }

      if (filters.toDate) {
        const to = new Date(
          `${filters.toDate}T23:59:59.999`
        );

        if (
          Number.isNaN(to.getTime()) ||
          transactionDate > to
        ) {
          return false;
        }
      }

      return true;
    });
  }

  // FILTER BY SENT OR RECEIVED
  if (filters.direction && filters.direction !== "ALL") {
    transactions = transactions.filter((tx) => {
      const netMovement = getAccountNetMovement(
        tx,
        accountId
      );

      if (filters.direction === "SENT") {
        const estimatedTransfer =
          Math.abs(netMovement) - tx.charged_tx_fee;

        return (
          netMovement < 0 &&
          estimatedTransfer > MIN_TRANSFER_TINYBARS
        );
      }

      return netMovement > 0;
    });
  }

  // NO MATCHING TRANSACTIONS
  if (transactions.length === 0) {
    console.log("\nNo matching transactions found.");
    return [];
  }

  // DISPLAY TRANSACTION HISTORY
  console.log("\n========================================");
  console.log("       MR GP TRANSACTION HISTORY");
  console.log("========================================");

  console.log("Account:", accountId);
  console.log("Transactions found:", transactions.length);

  for (const tx of transactions) {
    const date = new Date(
      Number(tx.consensus_timestamp) * 1000
    );

    const netMovement = getAccountNetMovement(
      tx,
      accountId
    );

    const networkFee = tx.charged_tx_fee;

    const direction =
      netMovement > 0
        ? "RECEIVED"
        : netMovement < 0
          ? "SENT"
          : "NO NET CHANGE";

    console.log("\n----------------------------------------");
    console.log("TRANSACTION INFORMATION");
    console.log("----------------------------------------");

    console.log("Transaction ID:", tx.transaction_id);
    console.log("Type:", tx.name);
    console.log("Status:", tx.result);
    console.log("Date:", date.toLocaleString());

    console.log(
      "Network Fee:",
      formatHbar(networkFee),
      "HBAR"
    );

    console.log("\nYOUR ACCOUNT SUMMARY");
    console.log("----------------------------------------");

    console.log("Account:", accountId);
    console.log("Direction:", direction);

    console.log(
      "Net Account Movement:",
      formatHbar(netMovement),
      "HBAR"
    );

    if (netMovement < 0) {
      const estimatedTransfer =
        Math.max(0, Math.abs(netMovement) - networkFee);

      console.log(
        "Estimated Transfer Amount:",
        formatHbar(estimatedTransfer),
        "HBAR"
      );
    } else if (netMovement > 0) {
      console.log(
        "Amount Received:",
        formatHbar(netMovement),
        "HBAR"
      );
    }

    console.log("\nTRANSFER PARTICIPANTS");
    console.log("----------------------------------------");

    const participants = tx.transfers ?? [];

    if (participants.length === 0) {
      console.log("No transfer details available.");
    } else {
      for (const transfer of participants) {
        const participantDirection =
          transfer.amount > 0
            ? "CREDITED"
            : transfer.amount < 0
              ? "DEBITED"
              : "NO CHANGE";

        console.log("----------------------------------------");

        console.log("Account:", transfer.account);
        console.log("Movement:", participantDirection);

        console.log(
          "Amount:",
          formatHbar(transfer.amount),
          "HBAR"
        );

        console.log("Approval:", transfer.is_approval);
      }
    }

    console.log("----------------------------------------");
  }

  console.log("\n========================================");
  console.log("       END OF TRANSACTION HISTORY");
  console.log("========================================");

  return transactions;
}
