import { useEffect, useState } from 'react'
import { sanPhamApi } from './sanPhamApi'

export default function useSanPham(id) {
  const [state, setState] = useState({ loading: true, data: null, error: '' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    const request = id ? sanPhamApi.getById(id) : sanPhamApi.getAll()
    request.then((response) => {
      if (active) setState({ loading: false, data: response.data, error: '' })
    }).catch((error) => {
      if (active) setState({ loading: false, data: null, error: error.message || 'Không thể tải sản phẩm.' })
    })
    return () => { active = false }
  }, [id, attempt])
  return { ...state, retry: () => { setState({ loading: true, data: null, error: '' }); setAttempt((value) => value + 1) } }
}

