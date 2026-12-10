// Starts the Spring Boot backend with the Maven wrapper on any OS.
import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const backendDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'backend')
const isWindows = process.platform === 'win32'
const command = isWindows ? 'mvnw.cmd' : './mvnw'

const child = spawn(command, ['spring-boot:run'], {
  cwd: backendDir,
  stdio: 'inherit',
  shell: isWindows,
})

child.on('exit', (code) => process.exit(code ?? 0))
