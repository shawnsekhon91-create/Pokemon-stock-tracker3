import React, { useState, useEffect } from 'react';

export default function PokemonStockTracker() {
  const [stores] = useState([
    { name: 'VancityCJ', url: 'https://vancitycj.com/collections/pokemon' },
    { name: 'RainCity', url: 'https://www.raincity.games/trading-card-games/pokemon/' },
    { name: 'Hobbiesville', url: 'https://hobbiesville.com/collections/pokemon-trading-cards' },
    { name: 'London Drugs', url: 'https://www.londondrugs.com/pokemon-trading-cards' },
    { name: 'Walmart Canada', url: 'https://www.walmart.ca/en/pokemon-cards/N-1874' }
  ]);

  const [results, setResults] = useState([]);
  const [isChecking, setIsChecking] = useState(false);
  const [keywords, setKeywords] = useState('booster, pack, box, elite trainer, sword, shield, scarlet, violet, rivals, chilling, tempest, radiance, evolving');

  const playAlertSound = () => {
    const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
    audio.play();
  };

  const checkStock = async () => {
    setIsChecking(true);
    const keywordList = keywords.toLowerCase().split(',').map(k => k.trim());

    const responses = await Promise.allSettled(
      stores.map(async (store) => {
        const res = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(store.url)}`);
        const data = await res.json();
        const text = data.contents.toLowerCase();
        const hasStock = keywordList.some(k => text.includes(k));
        return { ...store, hasStock };
      })
    );

    const newResults = responses.map(r => r.value);
    setResults(newResults);

    if (newResults.some(store => store?.hasStock)) {
      playAlertSound();
    }

    setIsChecking(false);
  };

  useEffect(() => {
    checkStock();
    const interval = setInterval(checkStock, 600000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>Pokémon Booster Pack Tracker (Vancouver)</h1>
      <p>Automatically refreshes every 10 minutes — will alert when stock appears 🔔</p>
      <button onClick={checkStock} disabled={isChecking}>
        {isChecking ? 'Checking...' : 'Check Now'}
      </button>
      <div>
        {results.map((store) => (
          <div key={store.name} style={{ marginTop: '10px', border: '1px solid gray', padding: '10px' }}>
            <a href={store.url} target="_blank" rel="noopener noreferrer">
              {store.name}
            </a>
            <span style={{ marginLeft: '10px', color: store.hasStock ? 'green' : 'red' }}>
              {store.hasStock ? 'In Stock 🔥' : 'No Stock'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
