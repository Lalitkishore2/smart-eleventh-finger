import {suite} from './scenarios.mjs'
self.onmessage=e=>self.postMessage(suite(e.data))
