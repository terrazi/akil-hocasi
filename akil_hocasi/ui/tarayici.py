"""Programın tarayıcıda açılan arayüzü: yerel sunucuyu başlatır, adresini varsayılan tarayıcıda açar."""

from __future__ import annotations

from PySide6.QtCore import QObject, QUrl, Signal
from PySide6.QtGui import QDesktopServices

from ..yerel.depo import Depo
from ..yerel.sunucu import Uygulama, YerelSunucu


class TarayiciArayuzu(QObject):
    _kur = Signal()                        # sunucu iş parçacığından arayüz iş parçacığına

    def __init__(self, servisler, pencere):
        super().__init__(pencere)
        self.depo = Depo(servisler.yollar.kok / "yerel.db")
        uyg = Uygulama(servisler, self.depo, self._kur.emit, lambda: (pencere.kurulum_metni, pencere.kurulum_hatasi))
        try:
            self.sunucu = YerelSunucu(uyg).baslat()
        except Exception:
            self.depo.kapat()
            raise
        self._kur.connect(pencere.model_kurulumunu_baslat)

    def ac(self) -> None:
        QDesktopServices.openUrl(QUrl(self.sunucu.adres))

    def durdur(self) -> None:
        self.sunucu.durdur()
        self.depo.kapat()
