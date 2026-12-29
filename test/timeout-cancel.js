import _Cancel from 'isotropic-cancel';
import _chai from 'isotropic-dev-dependencies/lib/chai.js';
import _Error from 'isotropic-error';
import _later from 'isotropic-later';
import _test from 'node:test';
import _TimeoutCancel from '../lib/timeout-cancel.js';

_test.describe('TimeoutCancel', () => {
    _test.it('should construct timeout cancel instances', () => {
        _chai.expect(_TimeoutCancel).to.be.a('function');
        _chai.expect(_TimeoutCancel).to.have.property('name').that.equals('TimeoutCancel');

        const timeoutCancel = new _TimeoutCancel();

        _chai.expect(timeoutCancel).to.be.a('TimeoutCancel');
        _chai.expect(timeoutCancel).to.be.an.instanceOf(_TimeoutCancel);
        _chai.expect(timeoutCancel).to.be.an.instanceOf(_Cancel);
        _chai.expect(timeoutCancel).to.have.property('canceled', false);
        _chai.expect(timeoutCancel).to.have.property('completed', false);
        _chai.expect(timeoutCancel.cancel).to.be.a('function');
        _chai.expect(timeoutCancel.complete).to.be.a('function');
        _chai.expect(timeoutCancel[Symbol.dispose]).to.be.a('function');
    });

    _test.it('should be a timeout cancel object factory', () => {
        const timeoutCancel = _TimeoutCancel();

        _chai.expect(timeoutCancel).to.be.an.instanceOf(_TimeoutCancel);
        _chai.expect(timeoutCancel).to.be.an.instanceOf(_Cancel);
        _chai.expect(timeoutCancel).to.have.property('canceled', false);
        _chai.expect(timeoutCancel).to.have.property('completed', false);
        _chai.expect(timeoutCancel.cancel).to.be.a('function');
        _chai.expect(timeoutCancel.complete).to.be.a('function');
        _chai.expect(timeoutCancel[Symbol.dispose]).to.be.a('function');
    });

    _test.it('should execute onCancel with a TimeoutError after the given timeout', {
        timeout: 987
    }, async () => {
        let canceledError = null;

        const timeoutCancel = _TimeoutCancel({
            details: {
                a: 1
            },
            onCancel: ({
                error
            }) => {
                canceledError = error;
            },
            subject: 'Some process',
            timeout: 34
        });

        _chai.expect(timeoutCancel).to.have.property('canceled', false);

        await _later(55);

        _chai.expect(timeoutCancel).to.have.property('canceled', true);
        _chai.expect(timeoutCancel).to.have.property('completed', true);

        _chai.expect(canceledError).to.be.an.instanceOf(_Error);
        _chai.expect(canceledError).to.have.property('details').that.deep.equals({
            a: 1,
            duration: 34
        });
        _chai.expect(canceledError).to.have.property('message', 'Some process timed out');
        _chai.expect(canceledError).to.have.property('name', 'TimeoutError');
    });

    _test.it('should accept a Temporal.Duration timeout', {
        timeout: 987
    }, async () => {
        let canceledError = null;

        const timeoutCancel = _TimeoutCancel({
            onCancel: ({
                error
            }) => {
                canceledError = error;
            },
            timeout: Temporal.Duration.from({
                milliseconds: 34
            })
        });

        await _later(55);

        _chai.expect(timeoutCancel).to.have.property('canceled', true);
        _chai.expect(timeoutCancel).to.have.property('completed', true);

        _chai.expect(canceledError).to.have.property('message', 'Task timed out');
        _chai.expect(canceledError).to.have.property('name', 'TimeoutError');
    });

    _test.it('should accept a Temporal.Duration timeout in weeks, months, or years', () => {
        for (const timeout of [{
            weeks: 1
        }, {
            months: 1
        }, {
            years: 1
        }]) {
            const timeoutCancel = _TimeoutCancel({
                timeout: Temporal.Duration.from(timeout)
            });

            _chai.expect(timeoutCancel.hasRef()).to.equal(true);
            timeoutCancel.cancel();
            _chai.expect(timeoutCancel.hasRef()).to.equal(false);
        }
    });

    _test.it('should not time out without a finite timeout', {
        timeout: 987
    }, async () => {
        const timeoutCancelInfinity = _TimeoutCancel({
                timeout: Infinity
            }),
            timeoutCancelNone = _TimeoutCancel();

        _chai.expect(timeoutCancelInfinity.hasRef()).to.equal(false);
        _chai.expect(timeoutCancelNone.hasRef()).to.equal(false);

        await _later(55);

        _chai.expect(timeoutCancelInfinity).to.have.property('canceled', false);
        _chai.expect(timeoutCancelNone).to.have.property('canceled', false);
    });

    _test.it('should not time out after being completed', {
        timeout: 987
    }, async () => {
        let cancelCount = 0;

        const timeoutCancel = _TimeoutCancel({
            onCancel: () => {
                cancelCount += 1;
            },
            timeout: 34
        });

        timeoutCancel.complete();

        await _later(55);

        _chai.expect(timeoutCancel).to.have.property('canceled', false);
        _chai.expect(cancelCount).to.equal(0);
    });

    _test.it('should not time out after being canceled', {
        timeout: 987
    }, async () => {
        let cancelCount = 0;

        const timeoutCancel = _TimeoutCancel({
            onCancel: () => {
                cancelCount += 1;
            },
            timeout: 34
        });

        timeoutCancel.cancel();

        await _later(55);

        _chai.expect(timeoutCancel).to.have.property('canceled', true);
        _chai.expect(cancelCount).to.equal(1);
    });

    _test.it('should not create a timer when constructed with an aborted signal', {
        timeout: 987
    }, async () => {
        let canceledError = null;

        const abortController = new AbortController();

        abortController.abort();

        {
            const timeoutCancel = _TimeoutCancel({
                onCancel: ({
                    error
                }) => {
                    canceledError = error;
                },
                signal: abortController.signal,
                timeout: 13
            });

            _chai.expect(timeoutCancel).to.have.property('canceled', true);
            _chai.expect(timeoutCancel.hasRef()).to.equal(false);
        }

        _chai.expect(canceledError).to.have.property('name', 'AbortError');

        await _later(34);

        _chai.expect(canceledError).to.have.property('name', 'AbortError');
    });

    _test.it('should support ref, unref, and hasRef', () => {
        {
            const timeoutCancel = _TimeoutCancel({
                timeout: 987
            });

            _chai.expect(timeoutCancel.hasRef()).to.equal(true);
            _chai.expect(timeoutCancel.unref()).to.equal(timeoutCancel);
            _chai.expect(timeoutCancel.hasRef()).to.equal(false);
            _chai.expect(timeoutCancel.ref()).to.equal(timeoutCancel);
            _chai.expect(timeoutCancel.hasRef()).to.equal(true);

            timeoutCancel.complete();
        }

        {
            const timeoutCancel = _TimeoutCancel();

            _chai.expect(timeoutCancel.hasRef()).to.equal(false);
            _chai.expect(timeoutCancel.unref()).to.equal(timeoutCancel);
            _chai.expect(timeoutCancel.ref()).to.equal(timeoutCancel);
        }
    });

    _test.it('should inherit base cancellation behavior', () => {
        let canceledError = null;

        const abortController = new AbortController(),
            timeoutCancel = _TimeoutCancel({
                onCancel: ({
                    error
                }) => {
                    canceledError = error;
                },
                subject: 'Some process',
                timeout: 987
            });

        timeoutCancel.cancel({
            signal: abortController.signal
        });

        _chai.expect(timeoutCancel).to.have.property('canceled', false);

        abortController.abort();

        _chai.expect(timeoutCancel).to.have.property('canceled', true);
        _chai.expect(timeoutCancel.hasRef()).to.equal(false);
        _chai.expect(canceledError).to.have.property('message', 'Some process aborted');
        _chai.expect(canceledError).to.have.property('name', 'AbortError');
    });
});

_test.describe('TimeoutCancel.timeoutError', () => {
    _test.it('should create a standardized TimeoutError', () => {
        {
            const error = _TimeoutCancel.timeoutError({
                details: {
                    a: 1
                },
                duration: 34,
                subject: 'Some process'
            });

            _chai.expect(error).to.be.an.instanceOf(_Error);
            _chai.expect(error).to.have.property('details').that.deep.equals({
                a: 1,
                duration: 34
            });
            _chai.expect(error).to.have.property('message', 'Some process timed out');
            _chai.expect(error).to.have.property('name', 'TimeoutError');
        }

        {
            const error = _TimeoutCancel.timeoutError({
                duration: 34
            });

            _chai.expect(error).to.have.property('details').that.deep.equals({
                duration: 34
            });
            _chai.expect(error).to.have.property('message', 'Task timed out');
            _chai.expect(error).to.have.property('name', 'TimeoutError');
        }
    });
});
