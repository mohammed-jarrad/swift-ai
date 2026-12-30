import { META_MASK_WALLET_INFO } from "@/constants/base";
import { getSwiftPrice } from "@/constants/data";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
   return twMerge(clsx(inputs));
}

export const copyToClipboard = async (text: string) => {
   await navigator.clipboard.writeText(text);
};

export async function connectMetaMaskWallet(metamaskProvider: any) {
   try {
      await metamaskProvider.request({ method: "eth_requestAccounts" });
   } catch (error) {
      throw error;
   }
}

export async function getConnectedAccount(metamaskProvider: any) {
   try {
      const accounts = await metamaskProvider.request({ method: "eth_accounts" });
      if (!accounts || accounts.length === 0) {
         return null;
      }
      return accounts[0];
   } catch {
      return null;
   }
}

export async function getMetaMaskProvider(): Promise<any | null> {
   if (typeof window === "undefined" || !("ethereum" in window)) {
      return null;
   }

   return new Promise((resolve) => {
      const providers: any[] = [];

      const handler = (event: any) => {
         const walletDetail = event.detail;
         providers.push(walletDetail);
         // if found MetaMask, stop and return it
         if (
            walletDetail.info.rdns === META_MASK_WALLET_INFO.rdns &&
            walletDetail.info.name === META_MASK_WALLET_INFO.name
         ) {
            window.removeEventListener("eip6963:announceProvider", handler);
            resolve(walletDetail.provider);
         }
      };

      window.addEventListener("eip6963:announceProvider", handler);

      // request all providers
      window.dispatchEvent(new Event("eip6963:requestProvider"));

      // fallback: after 500ms if we don't find MetaMask
      setTimeout(() => {
         if (providers.length === 0) {
            resolve(null);
         } else {
            const metamask = providers.find(
               (p) =>
                  p.info.rdns === META_MASK_WALLET_INFO.rdns &&
                  p.info.name === META_MASK_WALLET_INFO.name
            );
            resolve(metamask ? metamask.provider : null);
         }
      }, 500);
   });
}

export const getAmountInUSD = (numberOfCoins: number | string) => {
   numberOfCoins = typeof numberOfCoins === "string" ? parseFloat(numberOfCoins) : numberOfCoins;
   return numberOfCoins * getSwiftPrice();
};

export const getNumberOfCoins = (amountInUSD: number | string, price: number) => {
   amountInUSD = typeof amountInUSD === "string" ? parseFloat(amountInUSD) : amountInUSD;
   return Math.floor(amountInUSD / price);
};

export const isMobile = () => {
   const toMatch = [
      /Android/i,
      /webOS/i,
      /iPhone/i,
      /iPad/i,
      /iPod/i,
      /BlackBerry/i,
      /Windows Phone/i,
   ];

   return toMatch.some((toMatchItem) => {
      return navigator.userAgent.match(toMatchItem);
   });
};
