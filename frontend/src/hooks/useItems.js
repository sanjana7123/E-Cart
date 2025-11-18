import { useState, useEffect } from 'react'
import { getItems } from '@/services/api'

export function useItems() {
  const [items, setItems] = useState([])

  useEffect(() => {
    getItems().then(res => setItems(res.data))
  }, [])

  return { items }
}