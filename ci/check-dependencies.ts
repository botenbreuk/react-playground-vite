/* eslint-disable no-console */
/*
  Checks that all dependencies (and overrides) are pinned to an exact version,
  and that package-lock.json is in sync with package.json.
  Runs as a pre-commit hook and in the CI pipeline.
*/
import jsonLock from '../package-lock.json' with { type: 'json' };
import json from '../package.json' with { type: 'json' };

type DependencyMap = Record<string, string>;
// npm overrides can be nested: { "foo": "1.0.0", "bar": { "baz": "2.0.0", ".": "3.0.0" } }
type Overrides = { [name: string]: string | Overrides };

type PackageJson = {
  dependencies?: DependencyMap;
  devDependencies?: DependencyMap;
  overrides?: Overrides;
};
// eslint-disable-next-line @typescript-eslint/naming-convention
type PackageLock = { packages: { '': PackageJson } };

type DependencyType = 'dependencies' | 'devDependencies';

type Mismatch = {
  type: DependencyType;
  dependency: string;
  expected?: string; // from package.json
  locked?: string; // from package-lock.json
};

const pkg: PackageJson = json;
const lock: PackageLock = jsonLock;

const color = {
  red: (s: string) => `\x1b[31m${s}\x1b[0m`,
  green: (s: string) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s: string) => `\x1b[33m${s}\x1b[0m`
};

class PinnedChecker {
  // 1.2.3, 1.2.3-beta.1, 1.2.3+build.5
  private readonly exactVersion = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/;
  // Sources that aren't version ranges from the registry
  private readonly nonRegistry = /^(file:|link:|git\+|git:|github:|https?:)/;

  public isPinned(version: string): boolean {
    if (version.startsWith('npm:')) {
      // Alias: npm:other-package@1.2.3 -> check the version part
      return this.isPinned(version.slice(version.lastIndexOf('@') + 1));
    }
    return this.exactVersion.test(version) || this.nonRegistry.test(version);
  }
}

class Validator {
  private readonly unpinned: string[] = [];
  private readonly mismatches: Mismatch[] = [];
  private readonly checker = new PinnedChecker();

  validate(): boolean {
    console.log();
    console.log('Checking if all dependencies are pinned');
    this.checkPinned('dependencies');
    this.checkPinned('devDependencies');
    this.checkOverridesPinned(pkg.overrides ?? {});

    console.log('Checking if package-lock.json is in sync with package.json');
    this.checkInSync('dependencies');
    this.checkInSync('devDependencies');

    this.report();
    return this.unpinned.length === 0 && this.mismatches.length === 0;
  }

  private checkPinned(type: DependencyType) {
    for (const [name, version] of Object.entries(pkg[type] ?? {})) {
      if (!this.checker.isPinned(version)) {
        this.unpinned.push(
          ` ${color.yellow(name)} (${type}): "${version}" is not an exact version`
        );
      }
    }
  }

  private checkOverridesPinned(overrides: Overrides, path: string[] = []) {
    for (const [key, value] of Object.entries(overrides)) {
      const current = [...path, key];
      if (typeof value === 'string') {
        // "$foo" references the version of a direct dependency, which is checked separately
        if (!value.startsWith('$') && !this.checker.isPinned(value)) {
          this.unpinned.push(
            ` override ${color.yellow(current.join(' > '))}: "${value}" is not an exact version`
          );
        }
      } else {
        this.checkOverridesPinned(value, current);
      }
    }
  }

  private checkInSync(type: DependencyType) {
    const expected = pkg[type] ?? {};
    const locked = lock.packages[''][type] ?? {};
    const names = new Set([...Object.keys(expected), ...Object.keys(locked)]);

    for (const name of names) {
      if (expected[name] !== locked[name]) {
        this.mismatches.push({
          type,
          dependency: name,
          expected: expected[name],
          locked: locked[name]
        });
      }
    }
  }

  private report() {
    if (this.unpinned.length !== 0) {
      console.error(color.red('Error: non pinned dependencies:'));
      this.unpinned.forEach(line => console.error(line));
      console.log();
    }

    if (this.mismatches.length !== 0) {
      console.error(
        color.red('Error: package-lock.json is out of sync with package.json:')
      );
      for (const { type, dependency, expected, locked } of this.mismatches) {
        console.error(
          ` ${color.yellow(dependency)} (${type}): ` +
            `package.json: ${color.green(expected ?? 'missing')}, ` +
            `package-lock.json: ${color.red(locked ?? 'missing')}`
        );
      }
      console.log(
        `Run ${color.green('npm install')} to update package-lock.json and node_modules`
      );
      console.log();
    }

    if (this.unpinned.length === 0 && this.mismatches.length === 0) {
      console.log(`Check complete: ${color.green('no errors')}`);
      console.log();
    }
  }
}

process.exit(new Validator().validate() ? 0 : 1);
