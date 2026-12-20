// Âyet sınırı hizalama: ileri-geri (log-toplam-üs) ve Viterbi. 
#include <math.h>
#include <stdlib.h>
#include <string.h>
static inline double lse(double a,double b){ if(a<-1e300) return b; if(b<-1e300) return a; double m=a>b?a:b; return m+log(exp(a-m)+exp(b-m)); }
// t[0..K+1]: aday zamanları (0 = başlangıç, K+1 = bitiş); dep[k]: derinlik dB
// M parça; mu[1..M]: beklenen süre; sg: log-sigma; a: derinlik ödülü (dB başına); dref: referans derinlik
// kmin,kmax: süre oranı pencere (mu çarpanı); T: sıcaklık (<=1 temkinli)
// çıkış: post[(j)*(K+2)+k] = j. sınırın k. adayda olma olasılığı (j=1..M-1); vit[j] = Viterbi aday indisi; return = log Z
double hizala(int K,const double*t,const double*dep,const double*cn,const double*Sj,double kap,double phi,double s0,double lam,int M,const double*mu,const double*sga,double a,double dref,double kmin,double kmax,double T,double*post,int*vit){
  int W=K+2; size_t N=(size_t)(M+1)*W;
  double *af=malloc(N*sizeof(double)), *ab=malloc(N*sizeof(double)), *vv=malloc(N*sizeof(double)); int *bp=malloc(N*sizeof(int));
  for(size_t i=0;i<N;i++){af[i]=-1e308;ab[i]=-1e308;vv[i]=-1e308;bp[i]=-1;}
  af[0]=0; vv[0]=0;
  // ileri
  for(int j=1;j<=M;j++){
    int k0=1,k1=K; if(j==M){k0=K+1;k1=K+1;}
    double m=mu[j]; double sg=sga[j];
    for(int k=k0;k<=k1;k++){
      double bonus=(k<=K)? a*(dep[k]-dref):0.0;
      double s=-1e308,bs=-1e308; int bi=-1;
      for(int kp=k-1;kp>=0;kp--){
        double d=t[k]-t[kp]; if(d>kmax*m) break; if(d<kmin*m) continue;
        double pj=af[(size_t)(j-1)*W+kp]; if(pj<-1e300) continue;
        double z=(log(d)-log(m))/sg; double ne=kap*Sj[j], nn=cn[k]-cn[kp], sd=sqrt(s0*s0+phi*ne), zc=(nn-ne)/sd; double sc=-0.5*z*z - log(d)+bonus + lam*(-0.5*zc*zc-log(sd)); double lp=sc*T;
        s=lse(s,pj+lp);
        double v=vv[(size_t)(j-1)*W+kp]+sc;
        if(v>bs){bs=v;bi=kp;}
      }
      af[(size_t)j*W+k]=s; vv[(size_t)j*W+k]=bs; bp[(size_t)j*W+k]=bi;
    }
  }
  double Z=af[(size_t)M*W+K+1];
  // geri
  ab[(size_t)M*W+K+1]=0;
  for(int j=M;j>=1;j--){
    int k0=1,k1=K; if(j==M){k0=K+1;k1=K+1;}
    double m=mu[j]; double sg=sga[j];
    for(int k=k0;k<=k1;k++){
      double bk=ab[(size_t)j*W+k]; if(bk<-1e300) continue;
      double bonus=(k<=K)? a*(dep[k]-dref):0.0;
      for(int kp=k-1;kp>=0;kp--){
        double d=t[k]-t[kp]; if(d>kmax*m) break; if(d<kmin*m) continue;
        double z=(log(d)-log(m))/sg; double ne=kap*Sj[j], nn=cn[k]-cn[kp], sd=sqrt(s0*s0+phi*ne), zc=(nn-ne)/sd; double lp=(-0.5*z*z - log(d)+bonus + lam*(-0.5*zc*zc-log(sd)))*T;
        size_t id=(size_t)(j-1)*W+kp; ab[id]=lse(ab[id],bk+lp);
      }
    }
  }
  for(int j=1;j<M;j++) for(int k=1;k<=K;k++){
    double x=af[(size_t)j*W+k]+ab[(size_t)j*W+k]-Z; post[(size_t)j*W+k]= (af[(size_t)j*W+k]<-1e300||ab[(size_t)j*W+k]<-1e300)?0.0:exp(x);
  }
  // Viterbi geri izleme
  if(vv[(size_t)M*W+K+1]>-1e300){ int k=K+1; for(int j=M;j>=1;j--){ vit[j]=k; k=bp[(size_t)j*W+k]; } }
  else for(int j=0;j<=M;j++) vit[j]=-1;
  double vscore=vv[(size_t)M*W+K+1];
  free(af);free(ab);free(vv);free(bp);
  return Z + 0.0*vscore;
}
