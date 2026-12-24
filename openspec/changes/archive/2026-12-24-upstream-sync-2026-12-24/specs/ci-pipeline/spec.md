## MODIFIED Requirements

### Requirement: Upstream-only jobs stay off the fork

Jobs that publish, deploy, push images or run paid or hosted services on upstream's accounts SHALL run only in `elie222/rakazo`, and the brand guard SHALL run with lint and again on the built web app.

#### Scenario: A push to main on the fork

- **WHEN** a commit is pushed to the fork's `main`
- **THEN** the mobile update, production deploy, server image and weekly dependency jobs do not run, and the brand checks do

#### Scenario: A pull request changes the iOS native setup

- **WHEN** a pull request on the fork changes `apps/mobile/app.json` or a mobile plugin
- **THEN** the iOS Simulator build job is skipped, not queued for a runner the fork does not have

#### Scenario: The CLI publish workflow is started on the fork

- **WHEN** someone runs the CLI publish workflow by hand on the fork
- **THEN** its build and publish jobs are skipped and nothing is sent to npm

#### Scenario: Scheduled upstream jobs on the fork

- **WHEN** the two-hourly image publish or the weekly disposable domain refresh is triggered on the fork
- **THEN** all of its jobs are skipped, including the check for a needed build, no image is pushed and no pull request is opened

#### Scenario: Upstream's own jobs

- **WHEN** a job targets upstream's Expo project, host, server images, npm package, Snap Store, winget, disposable email domain list, dependency agent, review bot, App Store app or hosted Xcode 27 runner
- **THEN** its condition limits it to `elie222/rakazo`
