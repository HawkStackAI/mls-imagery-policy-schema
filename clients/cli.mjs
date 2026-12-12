#!/usr/bin/env node
import {lookup} from './index.mjs'
if (process.argv.length !== 3 || process.argv[2] === '--help') {
  console.log('Usage: relto-rules "Canopy MLS"')
  if (process.argv[2] !== '--help') process.exitCode = 1
} else {
  try {
    const answer = await lookup(process.argv[2])
    console.log(JSON.stringify(answer, null, 2))
    if (answer.review) process.exitCode = 2
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
