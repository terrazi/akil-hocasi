"""Programın tarayıcıda açılan arayüzü: yerel sunucuyu başlatır, adresini varsayılan tarayıcıda açar."""

from __future__ import annotations

import socket
from urllib.parse import urlsplit

from PySide6.QtCore import QObject, QUrl, Signal
from PySide6.QtGui import QDesktopServices

from ..yerel.depo import Depo
from ..yerel.kopru import SITE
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
        """Program tektir: site açılır (bu bilgisayardaki yapay zekâyı kullanır). İnternet yoksa aynı arayüzün
        bilgisayardaki kopyası açılır."""
        QDesktopServices.openUrl(QUrl(SITE + "/#bagla" if self._site_acik() else self.sunucu.adres))

    @staticmethod
    def _site_acik() -> bool:
        try:
            socket.create_connection((urlsplit(SITE).hostname, 443), timeout=2).close()
            return True
        except OSError:
            return False

    def durdur(self) -> None:
        self.sunucu.durdur()
        self.depo.kapat()
