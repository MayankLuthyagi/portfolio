import { MongoClient, Db } from 'mongodb';
import { Resolver } from 'node:dns/promises';

if (!process.env.MONGODB_URI) {
    throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}

const uri = process.env.MONGODB_URI;
const options = {};

async function getConnectionUri(): Promise<string> {
    if (process.env.NODE_ENV !== 'development' || !uri.startsWith('mongodb+srv://')) {
        return uri;
    }

    // Resolve Atlas SRV records with an explicit resolver, then give the
    // MongoDB driver a standard connection string. This avoids Node's failing
    // default SRV lookup on affected local Windows DNS configurations.
    const resolver = new Resolver();
    const dnsServers = (process.env.MONGODB_DNS_SERVERS || '8.8.8.8,1.1.1.1')
        .split(',')
        .map((server) => server.trim())
        .filter(Boolean);
    resolver.setServers(dnsServers);

    const parsedUri = new URL(uri);
    const srvRecords = await resolver.resolveSrv(`_mongodb._tcp.${parsedUri.hostname}`);
    const hosts = srvRecords
        .map((record) => `${record.name.replace(/\.$/, '')}:${record.port}`)
        .join(',');

    const searchParams = new URLSearchParams(parsedUri.searchParams);
    try {
        const txtRecords = await resolver.resolveTxt(parsedUri.hostname);
        for (const record of txtRecords) {
            for (const option of record.join('').split('&')) {
                const [key, value] = option.split('=', 2);
                if (key && value && !searchParams.has(key)) {
                    searchParams.set(key, value);
                }
            }
        }
    } catch {
        // Atlas TXT options are helpful but not required for every cluster.
    }
    searchParams.set('tls', 'true');

    const prefix = 'mongodb+srv://';
    const credentialsEnd = uri.indexOf('@', prefix.length);
    const credentials = credentialsEnd >= 0
        ? `${uri.slice(prefix.length, credentialsEnd)}@`
        : '';
    const query = searchParams.toString();

    return `mongodb://${credentials}${hosts}${parsedUri.pathname}${query ? `?${query}` : ''}`;
}

async function connectClient(): Promise<MongoClient> {
    const connectionUri = await getConnectionUri();
    return new MongoClient(connectionUri, options).connect();
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === 'development') {
    const globalWithMongo = global as typeof globalThis & {
        _mongoClientPromise?: Promise<MongoClient>;
    };

    if (!globalWithMongo._mongoClientPromise) {
        globalWithMongo._mongoClientPromise = connectClient();
    }
    clientPromise = globalWithMongo._mongoClientPromise;
} else {
    client = new MongoClient(uri, options);
    clientPromise = client.connect();
}

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
    const client = await clientPromise;
    const db = client.db('personal');
    return { client, db };
}

export default clientPromise;
