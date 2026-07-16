import _Cancel from 'isotropic-cancel';
import _Error from 'isotropic-error';
import _later from 'isotropic-later';
import _make from 'isotropic-make';

export default _make('TimeoutCancel', _Cancel, {
    hasRef () {
        return this._timer ?
            this._timer.hasRef() :
            false;
    },
    ref () {
        this._timer?.ref();

        return this;
    },
    unref () {
        this._timer?.unref();

        return this;
    },
    _cleanUp (...args) {
        if (this._timer) {
            this._timer.cancel();
            this._timer = null;
        }

        return Reflect.apply(_Cancel.prototype._cleanUp, this, args);
    },
    _init ({
        timeout,
        ...config
    } = {}) {
        Reflect.apply(_Cancel.prototype._init, this, [
            config
        ]);

        this._timer = null;

        if (!this._completed) {
            const duration = timeout instanceof Temporal.Duration ?
                timeout.total('milliseconds') :
                timeout;

            if (Number.isFinite(duration)) {
                this._timer = _later(duration, () => {
                    this._timer = null;

                    this.cancel({
                        reason: this.constructor.timeoutError({
                            details: this._details,
                            duration,
                            subject: this._subject
                        })
                    });
                });
            }
        }

        return this;
    }
}, {
    timeoutError ({
        details = {},
        duration,
        subject = 'Task'
    } = {}) {
        return _Error({
            details: {
                ...details,
                duration
            },
            message: `${subject} timed out`,
            name: 'TimeoutError'
        });
    }
});
