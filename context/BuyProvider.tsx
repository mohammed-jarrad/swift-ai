"use client";
import { USDT_CONTRACT } from "@/constants/base";
import {
   connectMetaMaskWallet,
   getConnectedAccount,
   getMetaMaskProvider,
   isMobile,
} from "@/lib/utils";
import { ethers } from "ethers";
import React, { useRef, useState } from "react";
import { createContext, useContextSelector } from "use-context-selector";

type ConnectingError = "META_MASK_NOT_DOWNLOADED" | "WALLET_NOT_CONNECTED" | "UNKNOWN_ERROR" | null;
type Loading = { connecting: boolean };
type Error = { buying: string | null; connecting: ConnectingError };

declare global {
   interface Window {
      ethereum?: any;
   }
}

type BuyContextType = {
   price: number;
   amount: string;
   handleChangeAmount: (e: React.ChangeEvent<HTMLInputElement>) => void;
   error: Error;
   setError: (error: Error) => void;
   loading: Loading;
   setLoading: (loading: Loading) => void;
   usdtBalance: string | null;
   handleConnectToMetaMask: () => Promise<void>;
   checkMetaMaskConnection: () => Promise<void>;
   connectedAccount: string | null;
   metamaskProviderRef: React.RefObject<any>;
} | null;

const BuyContext = createContext<BuyContextType>(null);

const BuyProvider = ({ price, children }: { price: number; children: React.ReactNode }) => {
   const metamaskProviderRef = useRef<any | null>(null);
   const [connectedAccount, setConnectedAccount] = useState<string | null>(null);

   const [amount, setAmount] = useState<string>(price.toString());
   const [error, setError] = useState<Error>({ buying: null, connecting: null });
   const [loading, setLoading] = useState<Loading>({ connecting: true });
   const [usdtBalance, setUsdtBalance] = useState<string | null>(null);

   const handleChangeAmount = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (error) setError((pre) => ({ ...pre, buying: null }));
      const value = e.target.value;
      setAmount(value);

      if (value && parseFloat(value) < price) {
         setError((pre) => ({ ...pre, buying: `Minimum amount is $${price}` }));
      }
   };

   // Reads the balance only. It has no signer, so it can't ask the user to sign or pay.
   async function loadUsdtBalance() {
      try {
         const account = await getConnectedAccount(metamaskProviderRef.current);
         const provider = new ethers.BrowserProvider(metamaskProviderRef.current);
         const usdtContract = new ethers.Contract(USDT_CONTRACT.address, USDT_CONTRACT.abi, provider);
         const [balance, decimals] = await Promise.all([
            usdtContract.balanceOf(account),
            usdtContract.decimals(),
         ]);
         setUsdtBalance(ethers.formatUnits(balance, decimals));
      } catch {
         // The balance can't be read, for example when the wallet is on another network.
         setUsdtBalance(null);
      }
   }

   async function handleConnectToMetaMask() {
      try {
         await connectMetaMaskWallet(metamaskProviderRef.current);
         setError((pre) => ({ ...pre, connecting: null }));
         loadUsdtBalance();
      } catch (error: any) {
         console.log("ERROR:", JSON.parse(JSON.stringify(error)));
         setError((pre) => ({ ...pre, connecting: error.message }));
      }
   }

   async function checkMetaMaskConnection() {
      try {
         setLoading((pre) => ({ ...pre, connecting: true }));
         if (isMobile()) {
            setError((pre) => ({ ...pre, connecting: null }));
            setLoading((pre) => ({ ...pre, connecting: false }));
            return;
         }
         // 1. get metaMask provider
         metamaskProviderRef.current = await getMetaMaskProvider();
         if (!metamaskProviderRef.current) {
            setError((pre) => ({ ...pre, connecting: "META_MASK_NOT_DOWNLOADED" }));
            return;
         }

         // 2. get connected account
         const connectedAccount = await getConnectedAccount(metamaskProviderRef.current);
         if (!connectedAccount) {
            setError((pre) => ({ ...pre, connecting: "WALLET_NOT_CONNECTED" }));
            return;
         }
         setConnectedAccount(connectedAccount);
         loadUsdtBalance();
      } catch (error: any) {
         console.log("ERROR:", JSON.parse(JSON.stringify(error)));
         setError((pre) => ({ ...pre, connecting: "UNKNOWN_ERROR" }));
      } finally {
         setLoading((pre) => ({ ...pre, connecting: false }));
      }
   }

   return (
      <BuyContext.Provider
         value={{
            price,
            metamaskProviderRef,
            handleChangeAmount,
            setError,
            setLoading,
            handleConnectToMetaMask,
            checkMetaMaskConnection,
            amount,
            error,
            loading,
            usdtBalance,
            connectedAccount,
         }}
      >
         {children}
      </BuyContext.Provider>
   );
};

function useBuy<Output>(selector: (context: BuyContextType) => Output) {
   return useContextSelector(BuyContext, selector);
}

export { BuyContext, BuyProvider, useBuy };
