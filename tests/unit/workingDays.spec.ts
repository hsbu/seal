import { test } from '@japa/runner'
import { workingDays } from '../../app/application/helpers/workingDays.js'

test.group('workingDays', () => {
  test('counts Mon–Fri as 5 days', ({ assert }) => {
    // Monday 2026-01-05 to Friday 2026-01-09
    assert.equal(workingDays(new Date('2026-01-05'), new Date('2026-01-09')), 5)
  })

  test('excludes Saturday and Sunday', ({ assert }) => {
    // Monday 2026-01-05 to Sunday 2026-01-11 = 5 working days
    assert.equal(workingDays(new Date('2026-01-05'), new Date('2026-01-11')), 5)
  })

  test('single Monday = 1 day', ({ assert }) => {
    assert.equal(workingDays(new Date('2026-01-05'), new Date('2026-01-05')), 1)
  })

  test('single Saturday = 0 days', ({ assert }) => {
    assert.equal(workingDays(new Date('2026-01-10'), new Date('2026-01-10')), 0)
  })

  test('two full weeks = 10 days', ({ assert }) => {
    // Mon 2026-01-05 to Fri 2026-01-16
    assert.equal(workingDays(new Date('2026-01-05'), new Date('2026-01-16')), 10)
  })
})
