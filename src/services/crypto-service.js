class СryptoService {

    async getResource(url) {
        
        const res = await fetch(url, { headers: { accept: 'application/json' } });
        if (!res.ok) {
            throw new Error(`Could not fetch ${url}, received ${res.status}`);
        }

        return res.json();
    }

    getAvailableSymbols() {
        try{
            return this.getResource(`/api/v1/symbol`);
        }
        catch(e) {
            console.error(e);
            return {}
        }
    }

    getFilteredLevel2Ticks(filter) {
        try{
            return this.getResource(`/api/v1/symbol/${filter}`);
        }
        catch(e) {
            console.error(e);
            return {}
        }
    }

    getLevel2FilterBySymbol(symbol, depth) {
        try{
            return this.getResource(`/api/v1/level2/${symbol}?depth=${depth}`);
        }
        catch(e) {
            console.error(e);
            return {}
        }
    }

    getQuoutehistoryBySymbol(symbol, count) {
        try{
            const date = Date.now();
            return this.getResource(`/api/v1/quotehistory/${symbol}/ticks?timestamp=${date}&count=${count}`);
        }
        catch(e) {
            console.error(e);
            return {}
        }
    }
}

export default СryptoService;
