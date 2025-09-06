import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

// --- MAINNET CONFIGURATION (FINAL) ---
const RECIPIENT_ADDRESS = '0x8721aA576a9d24F07870fDE1605113fc04e2a3cF';

// Somnia MAINNET Network Details
const SOMNIA_NETWORK = {
  chainId: '0x10d26', // Somnia Mainnet Chain ID (68838)
  chainName: 'Somnia Mainnet',
  nativeCurrency: { name: 'Somi', symbol: 'SOMI', decimals: 18 },
  rpcUrls: ['https://rpc-mainnet.somnia.network'],
  blockExplorerUrls: ['https://mainnet.somnia.w3us.site'],
};

// Token Configuration on Mainnet
const TOKENS = {
  SOMI: {
    symbol: SOMNIA_NETWORK.nativeCurrency.symbol,
    decimals: SOMNIA_NETWORK.nativeCurrency.decimals,
    isNative: true,
  },
  USDC: {
    address: '0xce294914C8a2fa60421526dc58b65D84c0798758',
    symbol: 'USDC',
    decimals: 6,
    isNative: false,
  },
};

const ERC20_ABI = ["function transfer(address to, uint256 amount) returns (bool)"];

// --- MAIN COMPONENT ---
export default function CryptoPayment() {
  const [walletAddress, setWalletAddress] = useState(null);
  const [networkError, setNetworkError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [txStatus, setTxStatus] = useState({ state: 'IDLE', message: '', hash: null });
  const [selectedToken, setSelectedToken] = useState('USDC');

  useEffect(() => {
    checkConnection();
    if (window.ethereum) {
      window.ethereum.on('chainChanged', () => window.location.reload());
      window.ethereum.on('accountsChanged', (accounts) => handleAccountsChanged(accounts));
    }
  }, []);

  const checkConnection = async () => {
    if (!window.ethereum) return;
    const accounts = await window.ethereum.request({ method: 'eth_accounts' });
    if (accounts.length > 0) {
      setWalletAddress(accounts[0]);
      checkNetwork();
    }
  };

  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    }
  };

  const checkNetwork = async () => {
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    if (chainId !== SOMNIA_NETWORK.chainId) {
      setNetworkError(`Wrong Network. Please switch to ${SOMNIA_NETWORK.chainName}.`);
    } else {
      setNetworkError(null);
    }
  };

  const addOrSwitchNetwork = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SOMNIA_NETWORK.chainId }],
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [SOMNIA_NETWORK],
          });
        } catch (addError) {
          console.error("Failed to add network:", addError);
        }
      }
    }
  };

  const handleAccountsChanged = (accounts) => {
    if (accounts.length > 0) {
      setWalletAddress(accounts[0]);
      checkNetwork();
    } else {
      setWalletAddress(null);
    }
  };

  const handleSendPayment = async (event) => {
    event.preventDefault();
    if (networkError) return;

    setIsLoading(true);
    setTxStatus({ state: 'PENDING', message: 'Please confirm in your wallet...', hash: null });

    try {
      const amount = event.target.amount.value;
      const tokenInfo = TOKENS[selectedToken];
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      let tx;

      if (tokenInfo.isNative) {
        const parsedAmount = ethers.parseEther(amount);
        tx = await signer.sendTransaction({ to: RECIPIENT_ADDRESS, value: parsedAmount });
      } else {
        const tokenContract = new ethers.Contract(tokenInfo.address, ERC20_ABI, signer);
        const parsedAmount = ethers.parseUnits(amount, tokenInfo.decimals);
        tx = await tokenContract.transfer(RECIIPENT_ADDRESS, parsedAmount);
      }

      setTxStatus({ state: 'PROCESSING', message: `Transaction sent...`, hash: tx.hash });
      await tx.wait();
      setTxStatus({ state: 'SUCCESS', message: `Transaction Successful!`, hash: tx.hash });

    } catch (error) {
      console.error(error);
      setTxStatus({ state: 'ERROR', message: error.reason || 'Transaction Failed.', hash: null });
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (!walletAddress) {
      return (
        <button onClick={connectWallet} className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg">
          Connect Wallet
        </button>
      );
    }

    if (networkError) {
      return (
        <div className="text-center">
          <div className="bg-red-500/20 border border-red-500 text-red-300 text-sm p-3 rounded-lg">
            {networkError}
          </div>
          <button onClick={addOrSwitchNetwork} className="mt-4 w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg">
            Switch to Somnia Network
          </button>
        </div>
      );
    }

    return (
      <form onSubmit={handleSendPayment} className="space-y-4">
        <div>
          <label htmlFor="token" className="block text-sm font-medium text-slate-300 mb-2">Select Token</label>
          <select id="token" value={selectedToken} onChange={(e) => setSelectedToken(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg p-3" disabled={isLoading}>
            <option value="USDC">USDC</option>
            <option value="SOMI">Somi (SOMI)</option>
          </select>
        </div>
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-slate-300 mb-2">Amount</label>
          <input type="number" id="amount" name="amount" step="0.0001" required placeholder="e.g., 10.5" className="w-full bg-slate-700 border border-slate-600 rounded-lg p-3" disabled={isLoading}/>
        </div>
        <button type="submit" disabled={isLoading || !!networkError} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg disabled:bg-slate-600">
          {isLoading ? 'Processing...' : 'Send Now'}
        </button>
      </form>
    );
  };

  return (
      <div className="bg-slate-900 text-white min-h-screen flex items-center justify-center font-sans p-4">
          <div className="w-full max-w-md bg-slate-800 rounded-2xl shadow-lg p-8 space-y-6">
              <div className="text-center">
                  <h1 className="text-3xl font-bold text-cyan-400">Send Crypto</h1>
                  <p className="text-slate-400 mt-2">on the Somnia Network</p>
              </div>
              {walletAddress && (
                  <div className="text-center bg-slate-700/50 p-3 rounded-lg">
                      <p className="text-sm text-slate-300">Connected Wallet:</p>
                      <p className="font-mono text-sm break-all text-green-400">{walletAddress}</p>
                  </div>
              )}
              
              {renderContent()}

              {txStatus.state !== 'IDLE' && (
                  <div className={`mt-6 p-4 rounded-lg text-center ${ txStatus.state === 'SUCCESS' ? 'bg-green-500/20 text-green-300' : txStatus.state === 'ERROR' ? 'bg-red-500/20 text-red-300' : 'bg-blue-500/20 text-blue-300'}`}>
                      <p className="font-semibold">{txStatus.message}</p>
                      {txStatus.hash && (
                          <a href={`${SOMNIA_NETWORK.blockExplorerUrls[0]}/tx/${txStatus.hash}`} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline mt-2 block text-sm break-all">
                              View Transaction
                          </a>
                      )}
                  </div>
              )}
          </div>
      </div>
  );
}
