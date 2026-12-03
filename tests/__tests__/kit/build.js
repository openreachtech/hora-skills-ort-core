import {
  spawnSync,
} from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import {
  tmpdir,
} from 'node:os'
import {
  join,
} from 'node:path'
import {
  fileURLToPath,
} from 'node:url'

describe('.claude/skills/build/scripts/build.js', () => {
  describe('package declaration output', () => {
    describe('when the build has run on this repository', () => {
      const repoRoot = fileURLToPath(new URL('../../../', import.meta.url))

      beforeAll(() => {
        rmSync(
          join(repoRoot, 'dist'),
          {
            recursive: true,
            force: true,
          }
        )
        spawnSync(
          'node',
          ['.claude/skills/build/scripts/build.js'],
          {
            cwd: repoRoot,
          }
        )
      })

      test('should copy kit/hora-package.json to dist/ byte for byte', () => {
        const received = readFileSync(join(repoRoot, 'dist/hora-package.json'))
        const expected = readFileSync(join(repoRoot, 'kit/hora-package.json'))

        expect(received)
          .toEqual(expected)
      })
    })

    describe('when kit/hora-package.json is absent and dist/ holds a stale copy', () => {
      const repoRoot = fileURLToPath(new URL('../../../', import.meta.url))
      const sandbox = join(tmpdir(), 'hoc-build-stale-declaration')

      beforeAll(() => {
        rmSync(sandbox, { recursive: true, force: true })
        mkdirSync(join(sandbox, '.claude/skills/build/scripts'), { recursive: true })
        mkdirSync(join(sandbox, 'kit/skills/hoc-sample'), { recursive: true })
        mkdirSync(join(sandbox, 'dist'), { recursive: true })
        cpSync(
          join(repoRoot, '.claude/skills/build/scripts/build.js'),
          join(sandbox, '.claude/skills/build/scripts/build.js')
        )
        writeFileSync(
          join(sandbox, 'kit/skills/hoc-sample/SKILL.md'),
          '---\nname: hoc-sample\ndescription: "A sample."\n---\n\n# Sample\n'
        )
        writeFileSync(join(sandbox, 'dist/hora-package.json'), '{"stale":true}')
        spawnSync(
          'node',
          ['.claude/skills/build/scripts/build.js'],
          {
            cwd: sandbox,
          }
        )
      })

      afterAll(() => {
        rmSync(sandbox, { recursive: true, force: true })
      })

      test('should remove the stale copy', () => {
        const received = existsSync(join(sandbox, 'dist/hora-package.json'))

        expect(received)
          .toBe(false)
      })
    })

    describe('when kit/hora-package.json is not valid JSON', () => {
      const repoRoot = fileURLToPath(new URL('../../../', import.meta.url))
      const sandbox = join(tmpdir(), 'hoc-build-invalid-declaration')

      beforeAll(() => {
        rmSync(sandbox, { recursive: true, force: true })
        mkdirSync(join(sandbox, '.claude/skills/build/scripts'), { recursive: true })
        mkdirSync(join(sandbox, 'kit/skills/hoc-sample'), { recursive: true })
        mkdirSync(join(sandbox, 'dist'), { recursive: true })
        cpSync(
          join(repoRoot, '.claude/skills/build/scripts/build.js'),
          join(sandbox, '.claude/skills/build/scripts/build.js')
        )
        writeFileSync(
          join(sandbox, 'kit/skills/hoc-sample/SKILL.md'),
          '---\nname: hoc-sample\ndescription: "A sample."\n---\n\n# Sample\n'
        )
        writeFileSync(join(sandbox, 'kit/hora-package.json'), '{ not json')
        writeFileSync(join(sandbox, 'dist/hora-package.json'), '{"previous":true}')
      })

      afterAll(() => {
        rmSync(sandbox, { recursive: true, force: true })
      })

      test('should abort the build and name the file', () => {
        const received = spawnSync(
          'node',
          ['.claude/skills/build/scripts/build.js'],
          {
            cwd: sandbox,
            encoding: 'utf8',
          }
        )

        expect(received)
          .toMatchObject({
            status: 1,
            stderr: expect.stringContaining('Not valid JSON: kit/hora-package.json'),
          })
      })

      test('should leave the previous dist/ output untouched', () => {
        spawnSync(
          'node',
          ['.claude/skills/build/scripts/build.js'],
          {
            cwd: sandbox,
          }
        )

        const received = readFileSync(join(sandbox, 'dist/hora-package.json'), 'utf8')

        expect(received)
          .toBe('{"previous":true}')
      })
    })
  })
})
