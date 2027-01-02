# Köpek robot — yerel yapay zekâ modeli kitaplığı (libkopekllama.so): llama.cpp + ince JNI katmanı, tek dosyada.
# Kullanım:  cmake -S . -B <çıktı> -DLLAMA_DIR=<llama.cpp kaynak klasörü> -DCMAKE_BUILD_TYPE=Release [Android araç zinciri seçenekleri]
# llama.cpp sürümü derlemede sabitlenir (.github/workflows/kopek-robot.yml içindeki LLAMA_SURUM); bu katman b13876 başlıklarına göre yazıldı.
cmake_minimum_required(VERSION 3.16)
project(kopekllama LANGUAGES C CXX)

if(NOT LLAMA_DIR)
    message(FATAL_ERROR "LLAMA_DIR verilmeli: llama.cpp kaynak klasörü")
endif()

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)
set(BUILD_SHARED_LIBS OFF CACHE BOOL "" FORCE)        # llama ve ggml kitaplığımızın içine gömülür
set(LLAMA_BUILD_COMMON OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_TOOLS OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_SERVER OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_APP OFF CACHE BOOL "" FORCE)
set(GGML_OPENMP OFF CACHE BOOL "" FORCE)              # ek kitaplık gerektirmesin; ggml kendi iş parçacıklarını kullanır
set(LLAMA_BUILD_MTMD ON CACHE BOOL "" FORCE)          # görme: llama.cpp'nin çok kipli kitaplığı (kamera görüntüsü modele gösterilir)
set(MTMD_VIDEO OFF CACHE BOOL "" FORCE)               # video çözücü (ffmpeg) gerekmez; tek tek kareler verilir
if(ANDROID)
    set(GGML_NATIVE OFF CACHE BOOL "" FORCE)
endif()

add_subdirectory(${LLAMA_DIR} llama-yapi EXCLUDE_FROM_ALL)

add_library(kopekllama SHARED kopek_llama.cpp)
# Telefon için iki derleme yapılır (genel ve yeni işlemcilere özel); dosya adı ile içindeki ad aynı olsun diye ad dışarıdan verilebilir.
set(KOPEK_KITAPLIK_ADI "kopekllama" CACHE STRING "Çıkan kitaplığın adı (lib<ad>.so)")
set_target_properties(kopekllama PROPERTIES OUTPUT_NAME ${KOPEK_KITAPLIK_ADI})
target_link_libraries(kopekllama PRIVATE mtmd llama)
target_compile_options(kopekllama PRIVATE -Wall -Wextra)
if(ANDROID)
    target_link_options(kopekllama PRIVATE "-Wl,-z,max-page-size=16384")   # 16 KB sayfalı yeni telefonlar
else()
    find_package(JNI REQUIRED)
    target_include_directories(kopekllama PRIVATE ${JNI_INCLUDE_DIRS})
endif()
