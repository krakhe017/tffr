import {I18n} from 'i18n-js';import {getLocales} from 'expo-localization';
const en={signIn:'Sign in',signUp:'Create account',email:'Email',password:'Password (8+)',firstName:'First name',lastName:'Last name',phone:'Phone with country code (+1555…)',docNumber:'ID number',
next:'Continue',verifyTitle:'Verify your contact',emailCode:'Email code',phoneCode:'SMS code',verify:'Verify',resend:'Resend codes',kycTitle:'Verify your identity',
docFront:'ID – front',docBack:'ID – back',selfie:'Selfie',submit:'Submit',kycHint:'Photos must be sharp, well lit, all corners visible.',kycPending:'Your documents are under review. We will unlock your wallet when approved.',
kycRejected:'Verification rejected. Please retake the photos.',refresh:'Refresh',balance:'Available balance',home:'Home',send:'Send',receive:'Receive',topUp:'Top up',history:'Activity',profile:'Profile',
amount:'Amount',recipient:'Tag, email or phone',note:'Note (optional)',confirm:'Confirm',fee:'Fee',total:'Total charged',giftCode:'Gift card code',redeem:'Redeem',empty:'No activity yet',
logout:'Sign out',scan:'Scan QR',yourTag:'Your SoulCash tag',sent:'Sent!',paid:'Payment received. Your balance will update in seconds.',pay:'Pay',share:'Share',lowRes:'Photo too small/blurry. Retake it closer.',
payHint:'Credit, debit, prepaid & gift Visa/Mastercard, Apple Pay, Google Pay and more.',error:'Something went wrong',
insufficient_funds:'Insufficient funds',invalid_credentials:'Wrong email or password',code_invalid:'Invalid code',already_registered:'Already registered',not_found:'Recipient not found',verify_contact:'Verify email and phone first',kyc_required:'Identity verification required',code_used:'Code already used'};
const es={signIn:'Entrar',signUp:'Crear cuenta',email:'Correo',password:'Contraseña (8+)',firstName:'Nombre',lastName:'Apellido',phone:'Celular con indicativo (+57…)',docNumber:'Número de documento',
next:'Continuar',verifyTitle:'Verifica tu contacto',emailCode:'Código del correo',phoneCode:'Código SMS',verify:'Verificar',resend:'Reenviar códigos',kycTitle:'Verifica tu identidad',
docFront:'Documento – frente',docBack:'Documento – reverso',selfie:'Selfie',submit:'Enviar',kycHint:'Fotos nítidas, bien iluminadas y con las 4 esquinas visibles.',kycPending:'Tus documentos están en revisión. Desbloquearemos tu cartera al aprobarlos.',
kycRejected:'Verificación rechazada. Toma las fotos de nuevo.',refresh:'Actualizar',balance:'Saldo disponible',home:'Inicio',send:'Enviar',receive:'Recibir',topUp:'Recargar',history:'Movimientos',profile:'Perfil',
amount:'Monto',recipient:'Tag, correo o celular',note:'Nota (opcional)',confirm:'Confirmar',fee:'Comisión',total:'Total a pagar',giftCode:'Código de tarjeta de regalo',redeem:'Canjear',empty:'Sin movimientos',
logout:'Cerrar sesión',scan:'Escanear QR',yourTag:'Tu tag SoulCash',sent:'¡Enviado!',paid:'Pago recibido. Tu saldo se actualizará en segundos.',pay:'Pagar',share:'Compartir',lowRes:'Foto muy pequeña o borrosa. Acércate y repite.',
payHint:'Crédito, débito, Visa/Mastercard prepago o de regalo, Apple Pay, Google Pay y más.',error:'Algo salió mal',
insufficient_funds:'Saldo insuficiente',invalid_credentials:'Correo o contraseña incorrectos',code_invalid:'Código inválido',already_registered:'Ya está registrado',not_found:'Destinatario no encontrado',verify_contact:'Verifica correo y celular primero',kyc_required:'Falta verificar identidad',code_used:'Código ya usado'};
const pt={...en,signIn:'Entrar',signUp:'Criar conta',email:'E-mail',password:'Senha (8+)',firstName:'Nome',lastName:'Sobrenome',phone:'Celular com DDI (+55…)',docNumber:'Número do documento',next:'Continuar',
verifyTitle:'Verifique seu contato',emailCode:'Código do e-mail',phoneCode:'Código SMS',verify:'Verificar',resend:'Reenviar códigos',kycTitle:'Verifique sua identidade',docFront:'Documento – frente',docBack:'Documento – verso',
submit:'Enviar',balance:'Saldo disponível',home:'Início',send:'Enviar',receive:'Receber',topUp:'Recarregar',history:'Atividade',profile:'Perfil',amount:'Valor',confirm:'Confirmar',fee:'Taxa',total:'Total cobrado',
redeem:'Resgatar',logout:'Sair',scan:'Ler QR',sent:'Enviado!',pay:'Pagar',share:'Compartilhar',insufficient_funds:'Saldo insuficiente'};
const fr={...en,signIn:'Connexion',signUp:'Créer un compte',email:'E-mail',password:'Mot de passe (8+)',firstName:'Prénom',lastName:'Nom',phone:'Mobile avec indicatif (+33…)',docNumber:'N° de pièce d’identité',next:'Continuer',
verifyTitle:'Vérifiez vos contacts',emailCode:'Code e-mail',phoneCode:'Code SMS',verify:'Vérifier',resend:'Renvoyer',kycTitle:'Vérifiez votre identité',docFront:'Pièce – recto',docBack:'Pièce – verso',submit:'Envoyer',
balance:'Solde disponible',home:'Accueil',send:'Envoyer',receive:'Recevoir',topUp:'Recharger',history:'Activité',profile:'Profil',amount:'Montant',confirm:'Confirmer',fee:'Frais',total:'Total débité',redeem:'Utiliser',
logout:'Déconnexion',scan:'Scanner QR',sent:'Envoyé !',pay:'Payer',share:'Partager',insufficient_funds:'Solde insuffisant'};
export const locale=getLocales()[0]?.languageTag||'en-US';
export const i18n=new I18n({en,es,pt,fr});i18n.locale=locale;i18n.enableFallback=true;i18n.defaultLocale='en';
export const t=(k,o)=>i18n.t(k,o);
export const errMsg=e=>i18n.t(e?.message,{defaultValue:i18n.t('error')});
export const money=(c,cur='usd')=>new Intl.NumberFormat(locale,{style:'currency',currency:cur.toUpperCase()}).format(c/100);
export const toCents=s=>Math.round(parseFloat(String(s).replace(',','.'))*100)||0;
