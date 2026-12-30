
# MR GP Hedera Toolkit

A TypeScript-based command-line toolkit for interacting with the Hedera network. Built to explore Hedera development, account management, HBAR transfers and transaction monitoring using the Hiero JavaScript SDK.

## Features

- Connects to Hedera Testnet.
- Retrieves account balances.
- Displays account information.
- Sends HBAR with user confirmation.
- Retrieves transaction history.
- Searches transactions by ID and type.
- Filters transactions by status, direction and date.
- Displays transaction fees and transfer details.

## Technology Stack

- TypeScript
- Node.js
- Hiero JavaScript SDK
- Hedera Mirror Node API
- dotenv
- tsx

## Requirements

- Node.js
- npm
- Git
- A Hedera Testnet account

## Installation

Clone the repository:

```bash
git clone https://github.com/MrGp01/MR-GP-HEDERA-TOOLKIT-V2.git
```

Navigate into the project:

```bash
cd MR-GP-HEDERA-TOOLKIT-V2
```

Install dependencies:

```bash
npm install
```

## Environment Configuration

Create a `.env` file in the project root:

```env
HEDERA_NETWORK=testnet
HEDERA_ACCOUNT_ID=YOUR_ACCOUNT_ID
HEDERA_PRIVATE_KEY=YOUR_PRIVATE_KEY
```

Replace the placeholders with your own Hedera Testnet credentials.

**Never publish your `.env` file or expose your private key.**

## Run the Toolkit

```bash
npx tsx src/index.ts
```

## TypeScript Validation

```bash
npx tsc --noEmit
```

## Security

This project is intended for Hedera Testnet development and learning.

Always protect your private keys and verify transaction details before authorising transfers.

## Roadmap

- [x] Hedera Testnet connection
- [x] Account balance lookup
- [x] Account information retrieval
- [x] HBAR transfer functionality
- [x] Transaction history
- [x] Transaction search and filters
- [ ] Improved transaction classification
- [ ] Interactive dashboard
- [ ] Mainnet support with additional safeguards

## Author

**MrGp01**

GitHub: https://github.com/MrGp01

## License

MIT License
