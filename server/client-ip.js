// Finds the visitor's own IP address behind Cloudflare and local reverse proxies.
// Votes are limited per internet connection, so a wrong address here either groups
// strangers together or lets one person look like many.
import { BlockList, isIP } from 'node:net';

function ranges(list) {
  const block = new BlockList();
  for (const range of list) {
    const [address, prefix] = range.split('/');
    block.addSubnet(address, Number(prefix), address.includes(':') ? 'ipv6' : 'ipv4');
  }
  return (ip) => block.check(ip, isIP(ip) === 6 ? 'ipv6' : 'ipv4');
}

const isLocal = ranges([
  '127.0.0.0/8', '10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '169.254.0.0/16', '100.64.0.0/10',
  '::1/128', 'fc00::/7', 'fe80::/10',
]);

// https://www.cloudflare.com/ips/ (checked 2027-01-01)
const isCloudflare = ranges([
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18',
  '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17',
  '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
  '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32',
  '2a06:98c0::/29', '2c0f:f248::/32',
]);

function cleanIp(value) {
  const ip = String(value || '').trim().replace(/^::ffff:(?=\d+\.)/i, '').replace(/%.*$/, '');
  return isIP(ip) ? ip : '';
}

export function getClientIp(req) {
  // Each proxy adds the address it got the request from at the end, so only the end of the
  // list can be trusted. Skip our own proxies to find who connected to them.
  const chain = [...String(req.headers['x-forwarded-for'] || '').split(','), req.socket?.remoteAddress].map(cleanIp);
  let ip = '';
  for (const hop of chain.reverse()) {
    if (!hop) break;
    ip = hop;
    if (!isLocal(hop)) break;
  }

  // Cloudflare always overwrites this header, so it can be trusted if the request came from
  // there. A local address means a proxy dropped the list (Traefik does by default). In that
  // case only a firewall that lets nobody but Cloudflare in prevents a forged header.
  if (!ip || isLocal(ip) || isCloudflare(ip)) {
    return cleanIp(req.headers['cf-connecting-ip']) || ip || 'unknown';
  }
  return ip;
}

// True if this address can't be a visitor's own, so different people share it.
export function isSharedAddress(ip) {
  return !isIP(ip) || isLocal(ip) || isCloudflare(ip);
}

// What counts as one connection: an IPv4 address, or the first half of an IPv6 address
// (/64), because every home connection has billions of addresses in its own /64.
export function connectionOf(ip) {
  if (isIP(ip) !== 6) return ip;
  const [head, tail] = new URL(`http://[${ip}]`).hostname.slice(1, -1).split('::');
  const groups = head ? head.split(':') : [];
  if (tail !== undefined) {
    const end = tail ? tail.split(':') : [];
    groups.push(...Array(8 - groups.length - end.length).fill('0'), ...end);
  }
  return `${groups.slice(0, 4).join(':')}::/64`;
}
