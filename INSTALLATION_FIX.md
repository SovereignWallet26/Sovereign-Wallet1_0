# Installation notes

This repository was adjusted to remove invalid dependency combinations and missing frontend files.

## Recommended environment

- Node.js 20.18.x
- npm 10+

## Install

```bash
npm install
```

## Contracts

```bash
cd contracts
npm run compile
npm run test
```

## Frontend

```bash
cd frontend
npm run build
npm run web
```

## Main fixes applied

- Updated `@typechain/ethers-v6` to a version compatible with `@nomicfoundation/hardhat-toolbox@4`.
- Removed invalid `@walletconnect/modal-react-native` dependency.
- Added missing Expo web/runtime dependencies.
- Removed unused `expo-font` plugin from `app.json`.
- Added missing frontend screens so the app boots without unresolved imports.
- Updated Hardhat Solidity compiler to `0.8.23` to match OpenZeppelin 5.
- Fixed `deploy.ts` to import `hre` correctly.
