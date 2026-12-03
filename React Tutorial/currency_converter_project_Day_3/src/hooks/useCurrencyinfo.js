import { useEffect, useState } from "react";

function useCurrencyInfo(currency){
    const [data,setData]=useState({})
    useEffect(() => {
        let cancelled = false

        fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${currency}.json`)
            .then((res) => {
                if (!res.ok) throw new Error(`Currency data request failed: ${res.status}`)
                return res.json()
            })
            .then((res) => {
                if (!cancelled) setData(res[currency] ?? {})
            })
            .catch((error) => {
                console.error(error)
                if (!cancelled) setData({})
            })

        return () => { cancelled = true }
    }, [currency])

    return data
}

export default useCurrencyInfo;
