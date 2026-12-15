/**
 * Crea los usuarios DEMO en el emulador de Authentication y sus perfiles
 * en el emulador de Firestore. Se niega a ejecutarse fuera del emulador.
 *
 * Solo existen dos roles: ADMIN y EMPLEADO.
 *
 * Uso:
 *   npx firebase-tools emulators:start --only auth,firestore --project demo-comanda-cafe
 *   npm run seed:emulator
 */
import process from 'node:process';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  console.error(
    'Este script solo funciona con emuladores. Define FIRESTORE_EMULATOR_HOST y FIREBASE_AUTH_EMULATOR_HOST.',
  );
  process.exit(1);
}

const projectId = process.env.GCLOUD_PROJECT || 'demo-comanda-cafe';
initializeApp({ projectId });

const auth = getAuth();
const db = getFirestore();

const DEMO_USERS = [
  {
    uid: 'demo-admin',
    email: 'admin@comanda.test',
    password: 'Comanda123!',
    name: 'Administración Imagina',
    role: 'ADMIN',
  },
  {
    uid: 'demo-empleado',
    email: 'empleado@comanda.test',
    password: 'Comanda123!',
    name: 'Empleado Imagina',
    role: 'EMPLEADO',
  },
];

// Restos de la versión anterior del MVP (roles STAFF/KITCHEN).
const LEGACY_UIDS = ['demo-staff', 'demo-kitchen'];

async function upsertAuthUser(user) {
  try {
    await auth.getUser(user.uid);
    await auth.updateUser(user.uid, {
      email: user.email,
      password: user.password,
      displayName: user.name,
      emailVerified: true,
      disabled: false,
    });
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;

    await auth.createUser({
      uid: user.uid,
      email: user.email,
      password: user.password,
      displayName: user.name,
      emailVerified: true,
    });
  }
}

async function removeLegacyUsers() {
  for (const uid of LEGACY_UIDS) {
    try {
      await auth.deleteUser(uid);
    } catch (error) {
      if (error.code !== 'auth/user-not-found') throw error;
    }

    await db.collection('users').doc(uid).delete();
  }
}

async function main() {
  await removeLegacyUsers();

  const batch = db.batch();

  for (const user of DEMO_USERS) {
    await upsertAuthUser(user);

    const ref = db.collection('users').doc(user.uid);
    const snapshot = await ref.get();

    batch.set(
      ref,
      {
        uid: user.uid,
        name: user.name,
        email: user.email,
        role: user.role,
        active: true,
        ...(snapshot.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  }

  await batch.commit();

  console.log('\nUsuarios demo listos (contraseña: Comanda123!):');
  DEMO_USERS.forEach((user) => console.log(`  ${user.role.padEnd(10)} ${user.email}`));
  console.log('\n');

  await db.terminate();
}

main().catch((error) => {
  console.error('Error al crear usuarios demo:', error);
  process.exitCode = 1;
});
