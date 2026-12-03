import { cleanup } from '@testing-library/react'
import { afterEach } from 'vite-plus/test'

// Testing Library сама очищает DOM после теста только при включённых глобальных переменных тестов (test.globals).
afterEach(() => {
  cleanup()
})
