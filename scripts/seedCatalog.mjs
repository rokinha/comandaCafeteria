import { readFileSync } from 'node:fs';
import process from 'node:process';
import { applicationDefault, cert, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { MENU_SETTINGS_DEFAULTS, SEED_PRODUCTS } from '../src/data/seedProducts.js';

const force = process.argv.includes('--force');
const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || undefined;
const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

function initialize() {
  try {
    if (credentialsPath) {
      const serviceAccount = JSON.parse(readFileSync(credentialsPath, 'utf8'));

      initializeApp({
        credential: cert(serviceAccount),
        projectId: serviceAccount.project_id || projectId,
      });
    } else {
      initializeApp({
        credential: applicationDefault(),
        ...(projectId ? { projectId } : {}),
      });
    }
  } catch (error) {
    console.error('\nNo se pudo inicializar Firebase Admin.');
    console.error(
      'Define GOOGLE_APPLICATION_CREDENTIALS con la ruta al service account JSON,',
    );
    console.error('o inicia sesión con: gcloud auth application-default login');
    console.error(`\nDetalle: ${error.message}\n`);
    process.exit(1);
  }
}

async function seed() {
  initialize();
  const db = getFirestore();
  const productsRef = db.collection('products');
  const batch = db.batch();

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const product of SEED_PRODUCTS) {
    const ref = productsRef.doc(product.id);
    const snapshot = await ref.get();

    if (snapshot.exists && !force) {
      skipped += 1;
      continue;
    }

    const data = {
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      available: product.available,
      active: product.active,
      allowsTemperatureSelection: product.allowsTemperatureSelection,
      sortOrder: product.sortOrder,
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (!snapshot.exists) {
      data.createdAt = FieldValue.serverTimestamp();
      created += 1;
    } else {
      updated += 1;
    }

    batch.set(ref, data, { merge: true });
  }

  const counterRef = db.collection('counters').doc('orders');
  const counterSnapshot = await counterRef.get();

  if (!counterSnapshot.exists) {
    batch.set(counterRef, { value: 0 });
  }

  const settingsRef = db.collection('settings').doc('menu');
  const settingsSnapshot = await settingsRef.get();

  if (!settingsSnapshot.exists) {
    batch.set(settingsRef, {
      ...MENU_SETTINGS_DEFAULTS,
      updatedAt: FieldValue.serverTimestamp(),
    });
  }

  await batch.commit();

  console.log('\nCarga de catálogo completada.');
  console.log(`  Productos creados:  ${created}`);
  console.log(`  Productos actualizados: ${updated}`);
  console.log(`  Productos omitidos: ${skipped}${force ? '' : ' (ya existían)'}`);
  console.log('  Contador de comandas: listo');
  console.log('  Configuración del menú: lista\n');

  if (skipped > 0 && !force) {
    console.log('Para sobrescribir los productos existentes usa: npm run seed -- --force\n');
  }

  await db.terminate();
}

seed().catch(async (error) => {
  console.error('\nError al cargar el catálogo:', error.message);
  console.error('Revisa las credenciales y los permisos del proyecto Firebase.\n');
  process.exitCode = 1;
});
