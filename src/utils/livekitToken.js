import jwtEncode from 'jwt-encode'

export function createToken(room, identity) {
  const payload = {
    iss: 'mykey',              // clé API Docker
    sub: identity,
    name: identity,
    video: { roomJoin: true, room, canPublish: true, canSubscribe: true },
    exp: Math.floor(Date.now() / 1000) + 3600
  }

  return jwtEncode(payload, 'mysecret') // secret Docker
}