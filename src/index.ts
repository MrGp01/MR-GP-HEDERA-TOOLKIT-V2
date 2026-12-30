
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { getAccountBalance } from "./core/balance.js";
import {
  getTransactionHistory,
  type TransactionFilters,
} from "./core/history.js";
import { transferHbar } from "./core/transfer.js";
import { getAccountInformation } from "./core/account.js";

const rl = createInterface({ input, output });

async function main() {
  let running = true;

  while (running) {
    console.log("\n========================================");
    console.log("           MR GP HEDERA TOOLKIT");
    console.log("========================================");
    console.log("1. View account balance");
    console.log("2. Transaction history & search");
    console.log("3. Send HBAR");
    console.log("4. View account information");
    console.log("5. Exit");
    console.log("========================================");

    const choice = await rl.question("Select an option: ");

    try {
      switch (choice.trim()) {
        case "1": {
          console.log("\nFetching account balance...");

          const balance = await getAccountBalance();

          console.log("\n========== ACCOUNT BALANCE ==========");
          console.log("Account:", balance.accountId);
          console.log("HBAR:", balance.hbar);
          console.log("Tinybars:", balance.tinybars);
          break;
        }

        case "2": {
          console.log("\n========================================");
          console.log("       TRANSACTION SEARCH & FILTER");
          console.log("========================================");

          const limitInput = await rl.question(
            "Number of transactions to retrieve (1-100, default 10): "
          );

          const limit = limitInput.trim() === ""
            ? 10
            : Number(limitInput);

          if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
            console.log("Enter a valid number between 1 and 100.");
            break;
          }

          const search = await rl.question(
            "Search transaction ID or type (press Enter to skip): "
          );

          console.log("\nSTATUS FILTER");
          console.log("1. All statuses");
          console.log("2. Successful only");
          console.log("3. Failed only");

          const statusChoice = await rl.question("Choose status: ");

          let status: TransactionFilters["status"] = "ALL";

          if (statusChoice.trim() === "2") {
            status = "SUCCESS";
          } else if (statusChoice.trim() === "3") {
            status = "FAILED";
          } else if (statusChoice.trim() !== "1" && statusChoice.trim() !== "") {
            console.log("Invalid status selection.");
            break;
          }

          console.log("\nDIRECTION FILTER");
          console.log("1. All transactions");
          console.log("2. Sent transactions");
          console.log("3. Received transactions");

          const directionChoice = await rl.question("Choose direction: ");

          let direction: TransactionFilters["direction"] = "ALL";

          if (directionChoice.trim() === "2") {
            direction = "SENT";
          } else if (directionChoice.trim() === "3") {
            direction = "RECEIVED";
          } else if (
            directionChoice.trim() !== "1" &&
            directionChoice.trim() !== ""
          ) {
            console.log("Invalid direction selection.");
            break;
          }

          const fromDate = await rl.question(
            "\nFrom date (YYYY-MM-DD, press Enter to skip): "
          );

          const toDate = await rl.question(
            "To date (YYYY-MM-DD, press Enter to skip): "
          );

          const filters: TransactionFilters = {
            search: search.trim() || undefined,
            status,
            direction,
            fromDate: fromDate.trim() || undefined,
            toDate: toDate.trim() || undefined,
          };

          console.log("\nSearching Hedera Testnet...");
          await getTransactionHistory(limit, filters);

          break;
        }

        case "3": {
          const recipient = await rl.question(
            "Recipient account ID: "
          );

          const amountInput = await rl.question(
            "Amount in HBAR: "
          );

          const amount = Number(amountInput);

          if (!Number.isFinite(amount) || amount <= 0) {
            console.log("Enter a valid HBAR amount.");
            break;
          }

          const confirm = await rl.question(
            `Confirm sending ${amount} HBAR to ${recipient}? (yes/no): `
          );

          if (confirm.trim().toLowerCase() !== "yes") {
            console.log("Transfer cancelled.");
            break;
          }

          console.log("\nProcessing transfer...");

          const result = await transferHbar(
            recipient.trim(),
            amount
          );

          console.log("\n========== TRANSFER RESULT ==========");
          console.log("Transaction ID:", result.transactionId);
          console.log("Status:", result.status);
          console.log("Sender:", result.sender);
          console.log("Recipient:", result.recipient);
          console.log("Amount:", result.amount, "HBAR");
          break;
        }

        case "4": {
          console.log("\nFetching account information...");

          const account = await getAccountInformation();

          console.log("\n========== ACCOUNT INFORMATION ==========");
          console.log(account);
          break;
        }

        case "5": {
          running = false;
          console.log("Exiting MR GP Hedera Toolkit.");
          break;
        }

        default: {
          console.log("Invalid option. Please choose 1, 2, 3, 4 or 5.");
        }
      }
    } catch (error) {
      console.error("\nOperation failed:", error);
    }
  }

  rl.close();
}

main().catch((error) => {
  console.error("Toolkit error:", error);
  rl.close();
  process.exitCode = 1;
});
