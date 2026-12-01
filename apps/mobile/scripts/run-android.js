const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const appRoot = path.resolve(__dirname, '..');
const env = {...process.env};

if (process.platform === 'win32') {
  // Keep Gradle's transformed Android headers out of the nested project path.
  env.GRADLE_USER_HOME = path.join(os.homedir(), '.gradle');
  env.HOME = env.HOME || os.homedir();
  env.ANDROID_USER_HOME = env.ANDROID_USER_HOME || path.join(os.homedir(), '.android');
  console.log(`Using Gradle cache path: ${env.GRADLE_USER_HOME}`);

  const programFiles = env.ProgramFiles || 'C:\\Program Files';
  const javaHomes = [
    env.JAVA_HOME,
    path.join(programFiles, 'Java', 'jdk-17'),
    path.join(programFiles, 'Java', 'jdk-21'),
    path.join(programFiles, 'Java', 'jdk-23'),
    path.join(programFiles, 'Android', 'Android Studio', 'jbr'),
  ].filter(Boolean);
  const javaHome = javaHomes.find(candidate => fs.existsSync(path.join(candidate, 'bin', 'java.exe')));

  if (javaHome) {
    env.JAVA_HOME = javaHome;
    env.PATH = [path.dirname(process.execPath), path.join(javaHome, 'bin'), env.PATH]
      .filter(Boolean)
      .join(path.delimiter);
    console.log(`Using Java: ${javaHome}`);
  } else {
    console.error('JDK not found. Install JDK 17 or Android Studio with its bundled JBR.');
    process.exit(1);
  }

  const localPropertiesPath = path.join(appRoot, 'android', 'local.properties');
  const localProperties = fs.existsSync(localPropertiesPath)
    ? fs.readFileSync(localPropertiesPath, 'utf8')
    : '';
  const sdkDir = localProperties.match(/^sdk\.dir=(.+)$/m)?.[1]?.trim().replace(/\\:/g, ':').replace(/\\\\/g, '\\');
  const androidSdk = sdkDir || env.ANDROID_HOME || env.ANDROID_SDK_ROOT;

  if (androidSdk) {
    console.log(`Using Android SDK: ${androidSdk}`);
    env.ANDROID_HOME = androidSdk;
    env.ANDROID_SDK_ROOT = androidSdk;
    env.PATH = [path.join(androidSdk, 'platform-tools'), path.join(androidSdk, 'emulator'), env.PATH]
      .filter(Boolean)
      .join(path.delimiter);
  }
}

const reactNativeEntry = require.resolve('react-native');
const reactNativeCli = path.join(path.dirname(reactNativeEntry), 'cli.js');
const result = spawnSync(process.execPath, [reactNativeCli, 'run-android', ...process.argv.slice(2)], {
  cwd: appRoot,
  env,
  stdio: 'inherit',
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
